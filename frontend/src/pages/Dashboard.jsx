import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Alert, Empty, Table, Tag, message } from "antd";
import { getList } from "../api/client.js";
import { getDashboard } from "../api/dashboardApi.js";
import { getOrders } from "../api/orderApi.js";
import { getMenuItems } from "../api/menuApi.js";
import { getTables } from "../api/tableApi.js";
import { getCategories } from "../api/categoryApi.js";
import { getPayments } from "../api/paymentApi.js";

const ORDER_STATUS_COLORS = {
  Pending: "orange",
  Preparing: "blue",
  Ready: "purple",
  Completed: "green",
  Cancelled: "red",
};

export default function Dashboard() {
  const [stats, setStats] = useState({
    todayPaidSales: 0,
    todayOrdersCount: 0,
    openOrdersCount: 0,
    availableTablesCount: 0,
    totalTablesCount: 0,
    totalMenuItems: 0,
    totalCategories: 0,
    recentOrders: [],
    menuItems: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        // Try /dashboard endpoint first (returns rich JSON on updated backend)
        const dashboardRes = await getDashboard().catch(() => null);
        if (
          active &&
          dashboardRes &&
          typeof dashboardRes === "object" &&
          Array.isArray(dashboardRes.recent_orders)
        ) {
          setStats({
            todayPaidSales: Number(dashboardRes.today_paid_sales || 0),
            todayOrdersCount: Number(dashboardRes.today_orders_count || 0),
            openOrdersCount: Number(dashboardRes.open_orders_count || 0),
            availableTablesCount: Number(dashboardRes.available_tables_count || 0),
            totalTablesCount: Number(dashboardRes.total_tables_count || 0),
            totalMenuItems: Number(dashboardRes.total_menu_items || 0),
            totalCategories: Number(dashboardRes.total_categories || 0),
            recentOrders: dashboardRes.recent_orders,
            menuItems: Array.isArray(dashboardRes.menu_items) ? dashboardRes.menu_items : [],
          });
          return;
        }

        // Fallback: aggregate live data directly from resource endpoints
        const [ordersRes, menuRes, tablesRes, categoriesRes, paymentsRes] = await Promise.all([
          getOrders({ limit: 100, sortBy: "id", sortDir: "desc" }),
          getMenuItems({ sortBy: "id", sortDir: "desc" }),
          getTables({ limit: 100, sortBy: "id", sortDir: "asc" }),
          getCategories(),
          getPayments({ limit: 100, sortBy: "id", sortDir: "desc" }),
        ]);

        if (!active) return;

        const orders = getList(ordersRes);
        const menu = getList(menuRes);
        const tables = getList(tablesRes);
        const categories = getList(categoriesRes);
        const payments = getList(paymentsRes);

        const today = new Date().toDateString();
        const todayOrders = orders.filter(
          (order) => order.created_at && new Date(order.created_at).toDateString() === today
        );
        const paidFromOrders = todayOrders
          .filter((order) => order.payment_status === "Paid")
          .reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
        const paidFromPayments = payments
          .filter(
            (payment) =>
              payment.paid_at &&
              new Date(payment.paid_at).toDateString() === today &&
              payment.payment_status === "Completed"
          )
          .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

        setStats({
          todayPaidSales: paidFromPayments > 0 ? paidFromPayments : paidFromOrders,
          todayOrdersCount: todayOrders.length,
          openOrdersCount: orders.filter((order) =>
            ["Pending", "Preparing", "Ready"].includes(order.status)
          ).length,
          availableTablesCount: tables.filter((table) => table.status === "available").length,
          totalTablesCount: tables.length,
          totalMenuItems: menu.length,
          totalCategories: categories.length,
          recentOrders: orders.slice(0, 6),
          menuItems: menu.slice(0, 6),
        });
      } catch (err) {
        if (!active) return;
        const msg = err.message || "Unable to load dashboard data";
        setError(msg);
        message.error(msg);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const columns = [
    {
      title: "Order",
      dataIndex: "id",
      render: (id) => <Link to={`/orders-group/order/${id}`}>#{id}</Link>,
    },
    {
      title: "Table",
      dataIndex: ["table", "table_number"],
      render: (num, row) => (num ? `Table ${num}` : row.table_id ? `Table #${row.table_id}` : "—"),
    },
    {
      title: "Total",
      dataIndex: "total_amount",
      render: (value) => `$${Number(value || 0).toFixed(2)}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (value) => <Tag color={ORDER_STATUS_COLORS[value] || "default"}>{value}</Tag>,
    },
  ];

  const kpis = [
    ["Today's paid sales", `$${stats.todayPaidSales.toFixed(2)}`],
    ["Today's orders", stats.todayOrdersCount],
    ["Open orders", stats.openOrdersCount],
    ["Available tables", `${stats.availableTablesCount} / ${stats.totalTablesCount}`],
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-[#2C3E50] mb-6">Dashboard</h2>
      {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map(([label, value]) => (
          <div
            key={label}
            className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-[#E67E22]"
          >
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className="text-2xl font-bold text-[#2C3E50]">{loading ? "…" : value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex justify-between mb-4">
          <h3 className="text-lg font-bold">Recent Orders</h3>
          <Link to="/orders-group/order">View all</Link>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={stats.recentOrders}
          pagination={false}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">
            Menu Items ({stats.totalMenuItems} items · {stats.totalCategories} categories)
          </h3>
          <Link to="/menu">Manage menu</Link>
        </div>
        {loading ? (
          <p className="text-gray-400">Loading menu items…</p>
        ) : stats.menuItems.length === 0 ? (
          <Empty description="No menu items yet" />
        ) : (
          stats.menuItems.map((item) => (
            <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-0">
              <div>
                <span className="font-medium text-[#2C3E50]">{item.name}</span>
                {item.category?.name && (
                  <Tag style={{ marginLeft: 8 }}>{item.category.name}</Tag>
                )}
              </div>
              <span className="font-semibold text-orange-600">
                ${Number(item.price || 0).toFixed(2)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
