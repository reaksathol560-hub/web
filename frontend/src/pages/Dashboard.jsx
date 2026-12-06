import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Alert, Table, Tag, message } from "antd";
import { getList } from "../api/client.js";
import { getOrders } from "../api/orderApi.js";
import { getMenuItems } from "../api/menuApi.js";
import { getTables } from "../api/tableApi.js";

export default function Dashboard() {
  const [data, setData] = useState({ orders: [], menu: [], tables: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      getOrders({ limit: 100, sortBy: "id", sortDir: "desc" }),
      getMenuItems({ sortBy: "id", sortDir: "desc" }),
      getTables({ limit: 100, sortBy: "id", sortDir: "asc" }),
    ]).then(([orders, menu, tables]) => setData({ orders: getList(orders), menu: getList(menu), tables: getList(tables) }))
      .catch((err) => { setError(err.message || "Unable to load dashboard data"); message.error(err.message || "Unable to load dashboard data"); })
      .finally(() => setLoading(false));
  }, []);
  const today = new Date().toDateString();
  const todayOrders = data.orders.filter((order) => new Date(order.created_at).toDateString() === today);
  const sales = todayOrders.filter((order) => order.payment_status === "Paid").reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  const pending = data.orders.filter((order) => ["Pending", "Preparing", "Ready"].includes(order.status)).length;
  const availableTables = data.tables.filter((table) => table.status === "available").length;
  const recent = data.orders.slice(0, 6);
  const columns = [
    { title: "Order", dataIndex: "id", render: (id) => <Link to={`/orders-group/order/${id}`}>#{id}</Link> },
    { title: "Table", dataIndex: ["table", "table_number"], render: (id) => id ? `Table ${id}` : "—" },
    { title: "Total", dataIndex: "total_amount", render: (value) => `$${Number(value || 0).toFixed(2)}` },
    { title: "Status", dataIndex: "status", render: (value) => <Tag>{value}</Tag> },
  ];
  return <div>
    <h2 className="text-2xl font-bold text-[#2C3E50] mb-6">Dashboard</h2>
    {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {[["Today's paid sales", `$${sales.toFixed(2)}`], ["Today's orders", todayOrders.length], ["Open orders", pending], ["Available tables", availableTables]].map(([label, value]) => <div key={label} className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-[#E67E22]"><p className="text-sm text-gray-500 mb-1">{label}</p><p className="text-2xl font-bold text-[#2C3E50]">{value}</p></div>)}
    </div>
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6"><div className="flex justify-between mb-4"><h3 className="text-lg font-bold">Recent Orders</h3><Link to="/orders-group/order">View all</Link></div><Table rowKey="id" loading={loading} columns={columns} dataSource={recent} pagination={false} /></div>
    <div className="bg-white rounded-xl shadow-sm p-6"><h3 className="text-lg font-bold mb-4">Menu Items</h3>{data.menu.slice(0, 6).map((item) => <div key={item.id} className="flex justify-between py-2 border-b last:border-0"><span>{item.name}</span><span>${Number(item.price || 0).toFixed(2)}</span></div>)}</div>
  </div>;
}
