import axios from 'axios';

const request = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 10000,
});

// 响应拦截器
request.interceptors.response.use(
  (res) => {
    const data = res.data;
    if (data.code !== 200) {
      console.warn(`[API] ${data.message}`);
    }
    return data;
  },
  (err) => {
    console.error('[API] 请求失败:', err.message);
    return Promise.reject(err);
  }
);

export default request;
