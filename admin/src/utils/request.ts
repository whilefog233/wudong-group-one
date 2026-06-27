import axios from 'axios';
import { message } from 'antd';

const request = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 10000,
});

// 请求拦截器 — 添加 token
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器
request.interceptors.response.use(
  (res) => {
    const data = res.data;
    if (data.code === 401) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_info');
      window.location.href = '/login';
      return Promise.reject(new Error('未登录'));
    }
    if (data.code !== 200) {
      message.error(data.message || '操作失败');
      return Promise.reject(new Error(data.message));
    }
    return data;
  },
  (err) => {
    message.error('网络错误');
    return Promise.reject(err);
  }
);

export default request;
