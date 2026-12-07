import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import dayjs from "dayjs";
import {
  Alert,
  Card,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { getPayments } from "../api/paymentApi.js";
import { getOrders } from "../api/orderApi.js";
import { getList } from "../api/client.js";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const ORDER_STATUS_COLORS = {
  Pending: "orange",
  Preparing: "blue",
  Ready: "purple",
  Completed: "green",
  Cancelled: "red",
};

function toLocalDateKey(value) {
  if (!value) return "";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : "";
}

function matchesDateRange(dateValue, range) {
  if (!range || (!range[0] && !range[1])) return true;
  const key = toLocalDateKey(dateValue);
  if (!key) return false;

  const start = range[0] ? range[0].format("YYYY-MM-DD") : "";
  const end = range[1] ? range[1].format("YYYY-MM-DD") : start;

  if (start && key < start) return false;
  if (end && key > end) return false;
  return true;
}

export default function ReportPage() {
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRange, setDateRange] = useState(null);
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

  const hasDateFilter = Boolean(dateRange && (dateRange[0] || dateRange[1]));
  const todayKey = dayjs().format("YYYY-MM-DD");

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      if (payment.payment_status !== "Completed") return false;
      const dateSource = payment.paid_at || payment.created_at;
      if (hasDateFilter) {
        return matchesDateRange(dateSource, dateRange);
      }
      return toLocalDateKey(dateSource) === todayKey;
    });
  }, [payments, hasDateFilter, dateRange, todayKey]);

  const selectedPeriodPaymentsTotal = filteredPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const totalCompletedRevenue = useMemo(
    () =>
      payments
        .filter((payment) => payment.payment_status === "Completed")
        .reduce((total, payment) => total + Number(payment.amount || 0), 0),
    [payments]
  );

  const methodTotals = useMemo(() => {
    const map = {};
    const sourcePayments = hasDateFilter
      ? filteredPayments
      : payments.filter((payment) => payment.payment_status === "Completed");

    sourcePayments.forEach((payment) => {
      const method = payment.payment_method || "Other";
      map[method] = (map[method] || 0) + Number(payment.amount || 0);
    });
    return Object.entries(map);
  }, [payments, filteredPayments, hasDateFilter]);

  const dateFilteredOrders = useMemo(() => {
    if (!hasDateFilter) return orders;
    return orders.filter((order) => matchesDateRange(order.created_at, dateRange));
  }, [orders, hasDateFilter, dateRange]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return dateFilteredOrders.filter((order) => {
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;

      const orderId = String(order.id || "");
      const dateKey = toLocalDateKey(order.created_at);
      const localeDate = order.created_at
        ? new Date(order.created_at).toLocaleDateString().toLowerCase()
        : "";
      const status = String(order.status || "").toLowerCase();
      const paymentStatus = String(order.payment_status || "").toLowerCase();

      return (
        orderId.includes(query.replace(/^#/, "")) ||
        `#${orderId}`.includes(query) ||
        dateKey.includes(query) ||
        localeDate.includes(query) ||
        status.includes(query) ||
        paymentStatus.includes(query)
      );
    });
  }, [dateFilteredOrders, statusFilter, search]);

  const dateOrdersCount = useMemo(() => {
    if (hasDateFilter) return dateFilteredOrders.length;
    return orders.filter((order) => toLocalDateKey(order.created_at) === todayKey).length;
  }, [orders, dateFilteredOrders, hasDateFilter, todayKey]);

  const selectedLabel = useMemo(() => {
    if (!hasDateFilter) return "";
    const start = dateRange[0]?.format("YYYY-MM-DD");
    const end = dateRange[1]?.format("YYYY-MM-DD");
    if (start && end && start !== end) return `${start} to ${end}`;
    return start || end || "";
  }, [hasDateFilter, dateRange]);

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
        <div>
          <Title level={2} style={{ margin: 0 }}>
            Reports
          </Title>
          {selectedLabel && (
            <Text type="secondary">Showing report results for {selectedLabel}</Text>
          )}
        </div>
        <Space wrap>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search order #, date, status"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 220 }}
          />
          <RangePicker
            allowClear
            allowEmpty={[true, true]}
            format="YYYY-MM-DD"
            value={dateRange}
            onChange={(dates) => setDateRange(dates)}
            presets={[
              { label: "Today", value: [dayjs().startOf("day"), dayjs().endOf("day")] },
              {
                label: "Yesterday",
                value: [dayjs().subtract(1, "day").startOf("day"), dayjs().subtract(1, "day").endOf("day")],
              },
              { label: "Last 7 Days", value: [dayjs().subtract(6, "day").startOf("day"), dayjs().endOf("day")] },
              { label: "This Month", value: [dayjs().startOf("month"), dayjs().endOf("day")] },
            ]}
          />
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
        </Space>
      </div>

      {error && <Alert type="error" message={error} showIcon />}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={
                hasDateFilter ? "Completed Payments (Selected)" : "Today's Completed Payments"
              }
              value={selectedPeriodPaymentsTotal}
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
              title={hasDateFilter ? "Orders in Selected Date" : "Orders Today"}
              value={dateOrdersCount}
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
        <Card
          size="small"
          title={
            hasDateFilter
              ? `Completed Payments by Method (${selectedLabel})`
              : "Completed Payments by Method"
          }
        >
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
