import { useState } from 'react';
import { Button, Form, Input, message } from 'antd';
import { useNavigate } from 'react-router';
import { apiRequest, jsonOptions } from '../api/client.js';
import BrandLogo from '../components/BrandLogo.jsx';

const LoginPage = () => {
  // 1. Move hook inside the component
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // 2. Move handler inside so it can access the 'navigate' function
  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    try {
      const result = await apiRequest('/login', jsonOptions('POST', { email, password }));
      const data = result.data || result;
      if (data.token) localStorage.setItem('auth_token', data.token);
      if (data.user) localStorage.setItem('auth_user', JSON.stringify(data.user));
      message.success('Login successful');
      navigate('/dashboard');
    } catch (error) {
      message.error(error.message || 'Unable to log in');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: "340px", margin: "80px auto", border: "1px solid #e5e7eb", borderRadius: "12px", background: "#ffffff", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", paddingTop: "28px" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
        <BrandLogo size={64} layout="vertical" />
        <h1 style={{ margin: 0, fontSize: "14px", fontWeight: 500, color: "#6b7280" }}>
          Sign in to continue
        </h1>
      </div>
      <Form
        name="basic"
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
        style={{ maxWidth: 600, margin: "30px" }}
        onFinish={handleLogin} // 5. Changed to onFinish
        autoComplete="off"
      >
        <Form.Item
          label="Email"
          name="email"
          rules={[{ required: true, type: 'email', message: 'Please enter a valid email!' }]}
        >
          <Input />
        </Form.Item>

        <Form.Item
          label="Password"
          name="password"
          rules={[{ required: true, message: 'Please input your password!' }]}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item label={null}>
          <Button type="primary" htmlType="submit" loading={loading}>
            Submit
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default LoginPage;
