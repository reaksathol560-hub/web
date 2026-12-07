import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { getEntity, getList } from "../api/client.js";
import { createUser, deleteUser, getMe, getUsers, updateUser } from "../api/userApi.js";

const { Title, Text } = Typography;

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "staff", label: "Staff" },
];

const ROLE_COLORS = {
  admin: "volcano",
  staff: "blue",
};

function readStoredUser() {
  try {
    const raw = localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function UserProfilePage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [form] = Form.useForm();

  const syncStoredCurrentUser = useCallback((user) => {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem("auth_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("auth_user");
    }
    window.dispatchEvent(new Event("auth-user-updated"));
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("auth_token");
      const [usersResult, meResult] = await Promise.all([
        getUsers({ limit: 100, sortBy: "id", sortDir: "asc" }),
        token ? getMe().catch(() => null) : Promise.resolve(null),
      ]);

      const userList = getList(usersResult);
      setUsers(userList);

      const me = meResult ? getEntity(meResult, "user") : null;
      if (me?.id) {
        syncStoredCurrentUser(me);
      } else {
        const stored = readStoredUser();
        if (stored?.id) {
          const refreshed = userList.find((item) => item.id === stored.id);
          if (refreshed) syncStoredCurrentUser(refreshed);
        }
      }
    } catch (err) {
      const msg = err.message || "Failed to load user profiles";
      setError(msg);
      message.error(msg);
    } finally {
      setLoading(false);
    }
  }, [syncStoredCurrentUser]);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesQuery =
        !query ||
        String(user.name || "").toLowerCase().includes(query) ||
        String(user.email || "").toLowerCase().includes(query);
      return matchesRole && matchesQuery;
    });
  }, [users, search, roleFilter]);

  const openCreate = () => {
    setEditingUser(null);
    form.resetFields();
    form.setFieldsValue({ role: "staff" });
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    form.resetFields();
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      role: user.role || "staff",
      password: "",
      confirmPassword: "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

  const handleSave = async (values) => {
    setSaving(true);
    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        role: values.role,
      };
      if (values.password && values.password.trim()) {
        payload.password = values.password;
      }

      if (editingUser) {
        const result = await updateUser(editingUser.id, payload);
        const updated = getEntity(result, "user");
        message.success("User profile updated");
        if (currentUser?.id === editingUser.id && updated?.id) {
          syncStoredCurrentUser(updated);
        }
      } else {
        await createUser(payload);
        message.success("User login created");
      }

      closeModal();
      await loadData();
    } catch (err) {
      message.error(err.message || "Unable to save user profile");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user) => {
    try {
      await deleteUser(user.id);
      message.success("User login deleted");

      if (currentUser?.id === user.id) {
        localStorage.removeItem("auth_token");
        syncStoredCurrentUser(null);
        navigate("/");
        return;
      }

      if (viewingUser?.id === user.id) {
        setViewingUser(null);
      }
      await loadData();
    } catch (err) {
      message.error(err.message || "Unable to delete user");
    }
  };

  const columns = [
    {
      title: "User",
      key: "user",
      render: (_, record) => (
        <Space>
          <Avatar style={{ backgroundColor: record.role === "admin" ? "#E67E22" : "#2C3E50" }}>
            {getInitials(record.name)}
          </Avatar>
          <div>
            <div className="font-semibold text-[#2C3E50]">
              {record.name}{" "}
              {currentUser?.id === record.id && <Tag color="green">You</Tag>}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              ID #{record.id}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Role",
      dataIndex: "role",
      render: (role) => (
        <Tag color={ROLE_COLORS[role] || "default"}>
          {String(role || "staff").toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Created",
      dataIndex: "created_at",
      render: formatDate,
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => setViewingUser(record)}>
            View
          </Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title={
              currentUser?.id === record.id
                ? "Delete your own login account? You will be signed out."
                : `Delete login account for ${record.name}?`
            }
            onConfirm={() => handleDelete(record)}
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Title level={2} style={{ marginBottom: 4 }}>
            User Profile &amp; Login Accounts
          </Title>
          <Text type="secondary">
            Manage your signed-in profile and create, view, update, or delete user login accounts.
          </Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Add User Login
        </Button>
      </div>

      {error && <Alert type="error" showIcon message={error} />}

      {currentUser && (
        <Card
          title={
            <Space>
              <UserOutlined />
              <span>Current Signed-In Profile</span>
            </Space>
          }
          extra={
            <Space>
              <Button icon={<EditOutlined />} onClick={() => openEdit(currentUser)}>
                Edit My Profile
              </Button>
              <Popconfirm
                title="Delete your own login account? You will be signed out."
                onConfirm={() => handleDelete(currentUser)}
                okButtonProps={{ danger: true }}
              >
                <Button danger icon={<DeleteOutlined />}>
                  Delete Account
                </Button>
              </Popconfirm>
            </Space>
          }
        >
          <div className="flex flex-wrap items-center gap-5">
            <Avatar
              size={64}
              style={{
                backgroundColor: currentUser.role === "admin" ? "#E67E22" : "#2C3E50",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {getInitials(currentUser.name)}
            </Avatar>
            <Descriptions column={{ xs: 1, sm: 2, md: 3 }} size="small" style={{ flex: 1 }}>
              <Descriptions.Item label="Name">{currentUser.name || "—"}</Descriptions.Item>
              <Descriptions.Item label="Email">{currentUser.email || "—"}</Descriptions.Item>
              <Descriptions.Item label="Role">
                <Tag color={ROLE_COLORS[currentUser.role] || "default"}>
                  {String(currentUser.role || "staff").toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="User ID">#{currentUser.id}</Descriptions.Item>
              <Descriptions.Item label="Created">
                {formatDate(currentUser.created_at)}
              </Descriptions.Item>
            </Descriptions>
          </div>
        </Card>
      )}

      <Card
        title="All User Login Accounts"
        extra={
          <Space wrap>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search name or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 220 }}
            />
            <Select
              value={roleFilter}
              onChange={setRoleFilter}
              style={{ width: 130 }}
              options={[
                { value: "all", label: "All Roles" },
                ...ROLE_OPTIONS,
              ]}
            />
          </Space>
        }
      >
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredUsers}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="User Profile Details"
        open={!!viewingUser}
        onCancel={() => setViewingUser(null)}
        footer={[
          <Button key="close" onClick={() => setViewingUser(null)}>
            Close
          </Button>,
          viewingUser && (
            <Button
              key="edit"
              type="primary"
              icon={<EditOutlined />}
              onClick={() => {
                const target = viewingUser;
                setViewingUser(null);
                openEdit(target);
              }}
            >
              Edit Profile
            </Button>
          ),
        ]}
      >
        {viewingUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar
                size={48}
                style={{ backgroundColor: viewingUser.role === "admin" ? "#E67E22" : "#2C3E50" }}
              >
                {getInitials(viewingUser.name)}
              </Avatar>
              <div>
                <div className="text-base font-semibold">{viewingUser.name}</div>
                <Text type="secondary">{viewingUser.email}</Text>
              </div>
            </div>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="User ID">#{viewingUser.id}</Descriptions.Item>
              <Descriptions.Item label="Name">{viewingUser.name}</Descriptions.Item>
              <Descriptions.Item label="Email">{viewingUser.email}</Descriptions.Item>
              <Descriptions.Item label="Role">
                <Tag color={ROLE_COLORS[viewingUser.role] || "default"}>
                  {String(viewingUser.role || "staff").toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Created At">
                {formatDate(viewingUser.created_at)}
              </Descriptions.Item>
              <Descriptions.Item label="Updated At">
                {formatDate(viewingUser.updated_at)}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>

      <Modal
        title={editingUser ? "Update User Login" : "Create User Login"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText={editingUser ? "Save Changes" : "Create User"}
      >
        <Form form={form} layout="vertical" onFinish={handleSave} autoComplete="off">
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: "Please enter the user's name" }]}
          >
            <Input placeholder="e.g. Sokha Dara" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: "Please enter an email address" },
              { type: "email", message: "Please enter a valid email address" },
            ]}
          >
            <Input placeholder="e.g. sokha@gmail.com" />
          </Form.Item>

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: "Please select a role" }]}
          >
            <Select options={ROLE_OPTIONS} />
          </Form.Item>

          <Form.Item
            name="password"
            label={editingUser ? "New Password (leave blank to keep current)" : "Password"}
            rules={[
              {
                required: !editingUser,
                message: "Please enter a password (at least 6 characters)",
              },
              { min: 6, message: "Password must be at least 6 characters" },
            ]}
          >
            <Input.Password placeholder="Minimum 6 characters" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirm Password"
            dependencies={["password"]}
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const password = getFieldValue("password");
                  if (!password && !value) {
                    return Promise.resolve();
                  }
                  if (password === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match"));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Re-enter password" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
