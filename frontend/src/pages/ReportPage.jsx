import { useEffect, useState } from "react";
import { Alert, Card, Col, Row, Statistic, Table, Typography, message } from "antd";
import { getPayments } from "../api/paymentApi.js";
import { getOrders } from "../api/orderApi.js";

const { Title } = Typography;
export default function ReportPage() {
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([getOrders({ limit: 100, sortBy: "id", sortDir: "desc" }), getPayments({ limit: 100, sortBy: "id", sortDir: "desc" })])
      .then(([orderResult, paymentResult]) => { setOrders(orderResult.data || []); setPayments(paymentResult.data || []); })
      .catch((err) => { setError(err.message || "Unable to load report data"); message.error(err.message || "Unable to load report data"); })
      .finally(() => setLoading(false));
  }, []);
  const today = new Date().toDateString();
  const todaysPayments = payments.filter((payment) => payment.paid_at && new Date(payment.paid_at).toDateString() === today && payment.payment_status === "Completed");
  const paidAmount = todaysPayments.reduce((total, payment) => total + Number(payment.amount || 0), 0);
  const columns = [
    { title: "Order", dataIndex: "id", render: (id) => `#${id}` },
    { title: "Date", dataIndex: "created_at", render: (date) => date ? new Date(date).toLocaleDateString() : "—" },
    { title: "Subtotal", dataIndex: "subtotal", render: (value) => `$${Number(value || 0).toFixed(2)}` },
    { title: "Discount", dataIndex: "total_discount", render: (value) => `$${Number(value || 0).toFixed(2)}` },
    { title: "Total", dataIndex: "total_amount", render: (value) => `$${Number(value || 0).toFixed(2)}` },
    { title: "Status", dataIndex: "status" },
  ];
  return <div><Title level={2}>Reports</Title>{error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}
    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
      <Col xs={24} sm={8}><Card><Statistic title="Today's Completed Payments" value={paidAmount} precision={2} prefix="$" loading={loading} /></Card></Col>
      <Col xs={24} sm={8}><Card><Statistic title="Orders Today" value={orders.filter((order) => new Date(order.created_at).toDateString() === today).length} loading={loading} /></Card></Col>
      <Col xs={24} sm={8}><Card><Statistic title="All Orders" value={orders.length} loading={loading} /></Card></Col>
    </Row>
    <Table rowKey="id" loading={loading} columns={columns} dataSource={orders} pagination={{ pageSize: 10 }} />
  </div>;
}
