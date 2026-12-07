import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tag, Typography, message } from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { createPayment, deletePayment, getPayments, updatePayment } from "../api/paymentApi.js";
import { getOrders } from "../api/orderApi.js";
import { getList } from "../api/client.js";

const { Title } = Typography;
const paymentMethods = ["Cash", "ABA", "ACLEDA", "KHQR"];
const paymentStatuses = ["Completed", "Pending", "Failed"];
const statusColors = { Completed: "green", Pending: "orange", Failed: "red" };

export default function PaymentPage() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [form] = Form.useForm();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [paymentResult, orderResult] = await Promise.all([
        getPayments({ limit: 100, sortBy: "id", sortDir: "desc" }),
        getOrders({ limit: 100, sortBy: "id", sortDir: "desc" }),
      ]);
      setPayments(getList(paymentResult));
      setOrders(getList(orderResult));
    } catch (error) {
      message.error(error.message || "Unable to load payments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(loadData); }, [loadData]);

  const filteredPayments = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase();
    return payments.filter((payment) => {
      const matchesStatus = statusFilter === "all" || payment.payment_status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;

      const paymentId = String(payment.id || "");
      const orderId = String(payment.order_id || "");
      const method = String(payment.payment_method || "").toLowerCase();
      const status = String(payment.payment_status || "").toLowerCase();
      const txId = String(payment.transaction_id || "").toLowerCase();
      const cleaned = query.replace(/^#/, "");

      return (
        paymentId.includes(cleaned) ||
        orderId.includes(cleaned) ||
        `#${orderId}`.includes(query) ||
        method.includes(query) ||
        status.includes(query) ||
        txId.includes(query)
      );
    });
  }, [payments, appliedSearch, statusFilter]);

  const openAdd = () => {
    setEditingPayment(null);
    form.resetFields();
    form.setFieldsValue({ payment_method: "Cash", payment_status: "Completed" });
    setModalOpen(true);
  };

  const openEdit = (payment) => {
    setEditingPayment(payment);
    form.setFieldsValue({
      order_id: payment.order_id,
      amount: Number(payment.amount),
      payment_method: payment.payment_method,
      payment_status: payment.payment_status,
      transaction_id: payment.transaction_id,
    });
    setModalOpen(true);
  };

  const handleOrderChange = (orderId) => {
    const selected = orders.find((order) => order.id === orderId);
    if (selected) form.setFieldValue("amount", Number(selected.total_amount || 0));
  };

  const savePayment = async () => {
    try {
      const values = await form.validateFields();
      if (editingPayment) await updatePayment(editingPayment.id, values);
      else await createPayment(values);
      message.success(editingPayment ? "Payment updated" : "Payment recorded");
      setModalOpen(false);
      await loadData();
    } catch (error) {
      if (error?.errorFields) return;
      message.error(error.message || "Unable to save payment");
    }
  };

  const removePayment = async (id) => {
    try {
      await deletePayment(id);
      message.success("Payment deleted");
      await loadData();
    } catch (error) {
      message.error(error.message || "Unable to delete payment");
    }
  };

  const columns = [
    { title: "Payment", dataIndex: "id" },
    { title: "Order", dataIndex: "order_id", render: (id) => `#${id}` },
    { title: "Amount", dataIndex: "amount", render: (amount) => `$${Number(amount || 0).toFixed(2)}` },
    { title: "Method", dataIndex: "payment_method" },
    { title: "Status", dataIndex: "payment_status", render: (status) => <Tag color={statusColors[status]}>{status}</Tag> },
    { title: "Transaction", dataIndex: "transaction_id", render: (id) => id || "—" },
    { title: "Paid At", dataIndex: "paid_at", render: (date) => date ? new Date(date).toLocaleString() : "—" },
    {
      title: "Actions",
      render: (_, record) => (
        <Space>
          <Button size="small" type="text" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
          <Popconfirm title="Delete this payment?" onConfirm={() => removePayment(record.id)}>
            <Button size="small" type="text" danger icon={<DeleteOutlined />}>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <Title level={2} style={{ margin: 0 }}>Payments</Title>
        <Space wrap>
          <Input.Search
            allowClear
            enterButton="Search"
            placeholder="Search order #, method, status, TXN"
            value={searchText}
            onChange={(e) => {
              const value = e.target.value;
              setSearchText(value);
              setAppliedSearch(value);
            }}
            onSearch={(value) => {
              setSearchText(value);
              setAppliedSearch(value);
            }}
            style={{ width: 290 }}
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 150 }}
            options={[
              { value: "all", label: "All Statuses" },
              ...paymentStatuses.map((status) => ({ value: status, label: status })),
            ]}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Payment</Button>
        </Space>
      </div>
      <Table rowKey="id" loading={loading} columns={columns} dataSource={filteredPayments} pagination={{ pageSize: 10 }} />
      <Modal title={editingPayment ? "Edit Payment" : "Add Payment"} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={savePayment} okText={editingPayment ? "Save Changes" : "Save Payment"} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="order_id" label="Order" rules={[{ required: true, message: "Select an order" }]}>
            <Select
              showSearch
              optionFilterProp="label"
              onChange={handleOrderChange}
              options={orders.map((order) => ({
                value: order.id,
                label: `Order #${order.id} · $${Number(order.total_amount || 0).toFixed(2)} (${order.payment_status})`,
              }))}
            />
          </Form.Item>
          <Form.Item name="amount" label="Amount (USD)" rules={[{ required: true, message: "Enter payment amount" }]}>
            <InputNumber min={0} step={0.01} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="payment_method" label="Payment Method" rules={[{ required: true }]}>
            <Select options={paymentMethods.map((method) => ({ value: method, label: method }))} />
          </Form.Item>
          <Form.Item name="payment_status" label="Payment Status" rules={[{ required: true }]}>
            <Select options={paymentStatuses.map((status) => ({ value: status, label: status }))} />
          </Form.Item>
          <Form.Item name="transaction_id" label="Transaction ID">
            <Input placeholder="Optional (e.g. TXN-KHQR-...)" allowClear />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
