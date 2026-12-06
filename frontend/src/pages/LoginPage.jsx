import { useState } from 'react';
import { Button, Form, Input, message } from 'antd';
import { useNavigate } from 'react-router';
import { apiRequest, jsonOptions } from '../api/client.js';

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
    <div style={{ maxWidth: "300px", margin: "100px auto", border: "1px solid gray", borderRadius: "10px" }}>
      <h1 style={{ display: "flex", alignItems: "center", justifyContent: "center", margin: "20px", fontSize: "30px", fontFamily: "-moz-initial" }}>
        Login
      </h1>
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
