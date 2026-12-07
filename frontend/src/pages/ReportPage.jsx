import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Alert, Card, Col, Row, Select, Space, Statistic, Table, Tag, Typography, message } from "antd";
import { getPayments } from "../api/paymentApi.js";
import { getOrders } from "../api/orderApi.js";
import { getList } from "../api/client.js";

const { Title, Text } = Typography;
const ORDER_STATUS_COLORS = {
  Pending: "orange",
  Preparing: "blue",
  Ready: "purple",
  Completed: "green",
  Cancelled: "red",
};

export default function ReportPage() {
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getOrders({ limit: 100, sortBy: "id", sortDir: "desc" }),
      getPayments({ limit: 100, sortBy: "id", sortDir: "desc" }),
    ])
      .then(([orderResult, paymentResult]) => {
        setOrders(getList(orderResult));
        setPayments(getList(paymentResult));
      })
      .catch((err) => {
        const msg = err.message || "Unable to load report data";
        setError(msg);
        message.error(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toDateString();
  const todaysPayments = useMemo(
    () =>
      payments.filter(
        (payment) =>
          payment.paid_at &&
          new Date(payment.paid_at).toDateString() === today &&
          payment.payment_status === "Completed"
      ),
    [payments, today]
  );

  const paidAmount = todaysPayments.reduce((total, payment) => total + Number(payment.amount || 0), 0);
  const totalCompletedRevenue = useMemo(
    () =>
      payments
        .filter((payment) => payment.payment_status === "Completed")
        .reduce((total, payment) => total + Number(payment.amount || 0), 0),
    [payments]
  );

  const methodTotals = useMemo(() => {
    const map = {};
    payments
      .filter((payment) => payment.payment_status === "Completed")
      .forEach((payment) => {
        const method = payment.payment_method || "Other";
        map[method] = (map[method] || 0) + Number(payment.amount || 0);
      });
    return Object.entries(map);
  }, [payments]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  const columns = [
    {
      title: "Order",
      dataIndex: "id",
      render: (id) => <Link to={`/orders-group/order/${id}`}>#{id}</Link>,
    },
    {
      title: "Date",
      dataIndex: "created_at",
      render: (date) => (date ? new Date(date).toLocaleDateString() : "—"),
    },
    {
      title: "Subtotal",
      dataIndex: "subtotal",
      render: (value) => `$${Number(value || 0).toFixed(2)}`,
    },
    {
      title: "Discount",
      dataIndex: "total_discount",
      render: (value) => `$${Number(value || 0).toFixed(2)}`,
    },
    {
      title: "Total",
      dataIndex: "total_amount",
      render: (value) => `$${Number(value || 0).toFixed(2)}`,
    },
    {
      title: "Payment",
      dataIndex: "payment_status",
      render: (value) => <Tag color={value === "Paid" ? "green" : "default"}>{value || "—"}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (value) => <Tag color={ORDER_STATUS_COLORS[value] || "default"}>{value}</Tag>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <Title level={2} style={{ margin: 0 }}>
          Reports
        </Title>
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ width: 170 }}
          options={[
            { value: "all", label: "All Order Statuses" },
            ...Object.keys(ORDER_STATUS_COLORS).map((status) => ({
              value: status,
              label: status,
            })),
          ]}
        />
      </div>

      {error && <Alert type="error" message={error} showIcon />}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Today's Completed Payments"
              value={paidAmount}
              precision={2}
              prefix="$"
              loading={loading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Completed Revenue"
              value={totalCompletedRevenue}
              precision={2}
              prefix="$"
              loading={loading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Orders Today"
              value={
                orders.filter(
                  (order) => order.created_at && new Date(order.created_at).toDateString() === today
                ).length
              }
              loading={loading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="All Orders" value={orders.length} loading={loading} />
          </Card>
        </Col>
      </Row>

      {methodTotals.length > 0 && (
        <Card size="small" title="Completed Payments by Method">
          <Space wrap size="middle">
            {methodTotals.map(([method, total]) => (
              <Tag key={method} color="orange" style={{ padding: "4px 10px", fontSize: 13 }}>
                <Text strong>{method}:</Text> ${total.toFixed(2)}
              </Tag>
            ))}
          </Space>
        </Card>
      )}

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={filteredOrders}
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}
