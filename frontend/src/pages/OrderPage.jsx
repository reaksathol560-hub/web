import { useCallback, useEffect, useState } from "react";
import { Button, Popconfirm, Space, Table, Tag, message } from "antd";
import { PlusCircleOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { deleteOrder, getOrders } from "../api/orderApi.js";

export default function OrderPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getOrders({ limit: 100, sortBy: "id", sortDir: "desc" });
      setOrders(Array.isArray(result?.data) ? result.data : []);
    } catch (error) { message.error(error.message || "Failed to load orders"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void Promise.resolve().then(loadOrders); }, [loadOrders]);

  const remove = async (id) => {
    try { await deleteOrder(id); message.success("Order deleted"); await loadOrders(); }
    catch (error) { message.error(error.message || "Unable to delete order"); }
  };
  const columns = [
    { title: "Order", dataIndex: "id", render: (id) => <a onClick={() => navigate(`/orders-group/order/${id}`)}>#{id}</a> },
    { title: "Staff", dataIndex: ["user", "name"], render: (name) => name || "—" },
    { title: "Table", dataIndex: ["table", "table_number"], render: (number) => number ? `Table ${number}` : "—" },
    { title: "Created", dataIndex: "created_at", render: (date) => date ? new Date(date).toLocaleString() : "—" },
    { title: "Total", dataIndex: "total_amount", render: (amount) => `$${Number(amount || 0).toFixed(2)}` },
    { title: "Payment", dataIndex: "payment_status", render: (status) => <Tag>{status || "—"}</Tag> },
    { title: "Status", dataIndex: "status", render: (status) => <Tag color={{ Pending: "orange", Preparing: "blue", Ready: "purple", Completed: "green", Cancelled: "red" }[status]}>{status}</Tag> },
    { title: "Actions", render: (_, record) => <Space><Button type="link" onClick={() => navigate(`/orders-group/order/${record.id}`)}>View</Button><Popconfirm title="Delete this order?" onConfirm={() => remove(record.id)}><Button type="link" danger>Delete</Button></Popconfirm></Space> },
  ];
  return <div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700 }}>Orders</h1>
      <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => navigate("/orders-group/order/create")}>Create Order</Button>
    </div>
    <Table rowKey="id" loading={loading} columns={columns} dataSource={orders} pagination={{ pageSize: 10 }} />
  </div>;
}
