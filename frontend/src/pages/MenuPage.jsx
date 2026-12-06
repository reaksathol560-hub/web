import { useEffect, useMemo, useState } from "react";
import { Button, Card, Empty, Form, Input, InputNumber, message, Modal, Popconfirm, Select, Space, Tag, Typography } from "antd";
import { DeleteOutlined, EditOutlined, MinusOutlined, PlusOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { getMenuItems, createMenuItems, updateMenuItems, deleteMenuItems } from "../api/menuApi.js";
import { getCategories } from "../api/categoryApi.js";
import { getList } from "../api/client.js";
import { getTables } from "../api/tableApi.js";
import { getUsers } from "../api/userApi.js";
import { createOrder, createOrderItem } from "../api/orderApi.js";

const { Title, Text } = Typography;
const money = (value) => `$${Number(value || 0).toFixed(2)}`;
const apiOrigin = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") || "http://127.0.0.1:8000";

function resolveImageUrl(image) {
  const trimmed = typeof image === "string" ? image.trim() : "";
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${apiOrigin}/storage/${trimmed.replace(/^\//, "")}`;
}

function MenuItemCover({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) {
    return <div className="h-36 bg-orange-50 flex items-center justify-center text-4xl">🍽️</div>;
  }
  return <img src={src} alt={alt} className="h-36 w-full object-cover" onError={() => setFailedSrc(src)} />;
}

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tables, setTables] = useState([]);
  const [users, setUsers] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState();
  const [tableId, setTableId] = useState();
  const [userId, setUserId] = useState();
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [failedPreviewSrc, setFailedPreviewSrc] = useState(null);
  const [form] = Form.useForm();
  const watchedImage = Form.useWatch("image", form);
  const previewImageUrl = resolveImageUrl(watchedImage);

  async function loadMenuItems() {
    setLoading(true);
    try {
      setItems(getList(await getMenuItems({ sortBy: "id", sortDir: "desc" })));
    } catch (error) {
      message.error(error.message || "Failed to load menu items");
    } finally { setLoading(false); }
  }

  useEffect(() => {
    void Promise.all([
      getMenuItems({ sortBy: "id", sortDir: "desc" }),
      getCategories(),
      getTables({ limit: 100, sortBy: "table_number", sortDir: "asc" }),
      getUsers({ limit: 100, sortBy: "id", sortDir: "asc" }),
    ]).then(([menuResult, categoryResult, tableResult, userResult]) => {
      setItems(getList(menuResult));
      setCategories(getList(categoryResult));
      setTables(getList(tableResult));
      setUsers(getList(userResult));
      const savedUser = JSON.parse(localStorage.getItem("auth_user") || "null");
      if (savedUser?.id) setUserId(savedUser.id);
    }).catch((error) => message.error(error.message || "Failed to load menu data"))
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesName = item.name?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !categoryFilter || Number(item.category_id) === Number(categoryFilter);
    return matchesName && matchesCategory;
  }), [items, search, categoryFilter]);
  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const totalItems = cart.reduce((sum, line) => sum + line.quantity, 0);

  const addToCart = (item) => {
    if (item.status !== "available") return;
    setCart((current) => {
      const existing = current.find((line) => line.id === item.id);
      return existing
        ? current.map((line) => line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { id: item.id, name: item.name, price: Number(item.price), quantity: 1 }];
    });
  };
  const changeQuantity = (id, amount) => setCart((current) => current
    .map((line) => line.id === id ? { ...line, quantity: line.quantity + amount } : line)
    .filter((line) => line.quantity > 0));

  const openAdd = () => {
    setEditingItem(null);
    setFailedPreviewSrc(null);
    form.resetFields();
    form.setFieldsValue({ status: "available" });
    setModalOpen(true);
  };
  const openEdit = (item) => {
    setEditingItem(item);
    setFailedPreviewSrc(null);
    form.setFieldsValue({ ...item, category_id: item.category_id ?? item.category?.id });
    setModalOpen(true);
  };
  const saveMenuItem = async () => {
    try {
      const values = await form.validateFields();
      const payload = { ...values, image: values.image?.trim() || null };
      if (editingItem) await updateMenuItems(editingItem.id, payload);
      else await createMenuItems(payload);
      message.success(editingItem ? "Menu item updated" : "Menu item created");
      setModalOpen(false);
      await loadMenuItems();
    } catch (error) {
      if (error?.errorFields) return;
      message.error(error.message || "Unable to save menu item");
    }
  };
  const removeMenuItem = async (id) => {
    try {
      await deleteMenuItems(id);
      setCart((current) => current.filter((line) => line.id !== id));
      message.success("Menu item deleted");
      await loadMenuItems();
    } catch (error) { message.error(error.message || "Unable to delete menu item"); }
  };

  const placeOrder = async () => {
    if (!cart.length) { message.warning("Add menu items to the cart first"); return; }
    if (!tableId || !userId) { message.warning("Choose a table and staff member"); return; }
    setPlacingOrder(true);
    try {
      const response = await createOrder({ user_id: userId, table_id: tableId, subtotal, total_discount: 0, total_amount: subtotal, status: "Pending", payment_status: "Unpaid" });
      const order = response.order ?? response.data?.order ?? response;
      for (const line of cart) {
        await createOrderItem({ order_id: order.id, menu_item_id: line.id, quantity: line.quantity, price: line.price, discount: 0, subtotal: line.price * line.quantity });
      }
      message.success(`Order #${order.id} created`);
      setCart([]);
      setTableId(undefined);
    } catch (error) {
      message.error(error.message || "Unable to create order");
    } finally { setPlacingOrder(false); }
  };

  return <div>
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div><Title level={2} style={{ margin: 0 }}>Menu</Title><Text type="secondary">Choose items and add them to the order cart.</Text></div>
      <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Menu Item</Button>
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
      <section>
        <Space wrap style={{ display: "flex", marginBottom: 16 }}>
          <Input.Search placeholder="Search menu" allowClear onChange={(event) => setSearch(event.target.value)} style={{ width: 260 }} />
          <Select allowClear placeholder="All categories" value={categoryFilter} onChange={setCategoryFilter} style={{ width: 200 }} options={categories.map((category) => ({ value: category.id, label: category.name }))} />
        </Space>
        {loading ? <div className="py-16 text-center">Loading menu…</div> : filteredItems.length === 0 ? <Empty description="No menu items found" /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredItems.map((item) => {
              const category = categories.find((entry) => Number(entry.id) === Number(item.category_id));
              const imageUrl = resolveImageUrl(item.image);
              return <Card key={item.id} hoverable className="h-full" cover={<MenuItemCover src={imageUrl} alt={item.name} />}>
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between gap-2"><Text strong className="text-base">{item.name}</Text><Tag color={item.status === "available" ? "green" : "default"}>{item.status}</Tag></div>
                  <Text type="secondary" className="mt-1">{category?.name || item.category?.name || "Menu item"}</Text>
                  {item.description && <Text className="mt-2 line-clamp-2 min-h-10">{item.description}</Text>}
                  <div className="flex justify-between items-center mt-4"><Text strong className="text-lg text-orange-600">{money(item.price)}</Text><Button type="primary" icon={<PlusOutlined />} disabled={item.status !== "available"} onClick={() => addToCart(item)}>Add</Button></div>
                  <div className="flex justify-end gap-1 mt-2 border-t pt-2">
                    <Button size="small" type="text" icon={<EditOutlined />} onClick={() => openEdit(item)}>Edit</Button>
                    <Popconfirm title="Delete this menu item?" onConfirm={() => removeMenuItem(item.id)}><Button size="small" type="text" danger icon={<DeleteOutlined />}>Delete</Button></Popconfirm>
                  </div>
                </div>
              </Card>;
            })}
          </div>
        )}
      </section>
      <aside className="xl:sticky xl:top-6">
        <Card title={<span><ShoppingCartOutlined /> Order Cart ({totalItems})</span>}>
          <Space direction="vertical" size="middle" className="w-full">
            <Select placeholder="Select table" value={tableId} onChange={setTableId} className="w-full" options={tables.map((table) => ({ value: table.id, label: `Table ${table.table_number} · ${table.status}` }))} />
            <Select placeholder="Select staff" value={userId} onChange={setUserId} className="w-full" options={users.map((user) => ({ value: user.id, label: `${user.name} (${user.role})` }))} />
            {cart.length === 0 ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Your cart is empty" /> : <div className="max-h-[45vh] overflow-y-auto">
              {cart.map((line) => <div key={line.id} className="py-3 border-b last:border-0">
                <div className="flex justify-between gap-2"><Text strong>{line.name}</Text><Button type="text" size="small" danger icon={<DeleteOutlined />} aria-label={`Remove ${line.name}`} onClick={() => setCart((current) => current.filter((item) => item.id !== line.id))} /></div>
                <div className="flex justify-between items-center mt-2"><Text type="secondary">{money(line.price)} each</Text><Space size={4}><Button size="small" icon={<MinusOutlined />} onClick={() => changeQuantity(line.id, -1)} /><Text>{line.quantity}</Text><Button size="small" icon={<PlusOutlined />} onClick={() => changeQuantity(line.id, 1)} /></Space></div>
                <div className="text-right mt-1"><Text strong>{money(line.price * line.quantity)}</Text></div>
              </div>)}
            </div>}
            <div className="flex justify-between border-t pt-3"><Text strong>Subtotal</Text><Text strong>{money(subtotal)}</Text></div>
            <Button type="primary" block size="large" loading={placingOrder} disabled={!cart.length} onClick={placeOrder}>Create Order · {money(subtotal)}</Button>
          </Space>
        </Card>
      </aside>
    </div>
    <Modal title={editingItem ? "Edit Menu Item" : "Add Menu Item"} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={saveMenuItem} okText={editingItem ? "Save Changes" : "Add Item"} destroyOnClose>
      <Form form={form} layout="vertical">
        <Form.Item name="name" label="Food Name" rules={[{ required: true, message: "Enter a food name" }]}><Input /></Form.Item>
        <Form.Item name="category_id" label="Category" rules={[{ required: true, message: "Select a category" }]}><Select options={categories.map((category) => ({ value: category.id, label: category.name }))} /></Form.Item>
        <Form.Item name="price" label="Price (USD)" rules={[{ required: true, message: "Enter a price" }]}><InputNumber min={0} step={0.01} style={{ width: "100%" }} /></Form.Item>
        <Form.Item name="status" label="Status" rules={[{ required: true }]}><Select options={[{ value: "available", label: "Available" }, { value: "unavailable", label: "Unavailable" }]} /></Form.Item>
        <Form.Item
          name="image"
          label="Picture Link (URL)"
          rules={[{
            validator: (_, value) => {
              const trimmed = value?.trim();
              if (!trimmed) return Promise.resolve();
              if (editingItem?.image && trimmed === editingItem.image) return Promise.resolve();
              try {
                const parsed = new URL(trimmed);
                if (parsed.protocol === "http:" || parsed.protocol === "https:") return Promise.resolve();
              } catch {
                // Invalid URL
              }
              return Promise.reject(new Error("Enter a valid picture URL (http:// or https://)"));
            },
          }]}
        >
          <Input placeholder="https://example.com/food.jpg" allowClear />
        </Form.Item>
        {previewImageUrl && (
          <div className="mb-4">
            {failedPreviewSrc === previewImageUrl ? (
              <div className="h-32 rounded-md border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-sm text-gray-500">
                Could not load image preview from this link
              </div>
            ) : (
              <img
                src={previewImageUrl}
                alt="Menu item preview"
                className="h-32 w-full object-cover rounded-md border border-gray-200"
                onError={() => setFailedPreviewSrc(previewImageUrl)}
              />
            )}
          </div>
        )}
        <Form.Item name="description" label="Description"><Input.TextArea rows={3} /></Form.Item>
      </Form>
    </Modal>
  </div>;
}
