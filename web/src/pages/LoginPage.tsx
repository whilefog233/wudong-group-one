import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import request from '../utils/request';

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) {
      alert('请填写手机号和密码');
      return;
    }
    setLoading(true);
    try {
      const url = mode === 'login' ? '/api/user/login' : '/api/user/register';
      const data = mode === 'login' ? { phone, password } : { phone, password, nickname };
      const res = await request.post(url, data);
      const result = res.data;
      localStorage.setItem('token', result.token);
      localStorage.setItem('userId', String(result.user.id));
      localStorage.setItem('userInfo', JSON.stringify(result.user));
      alert(mode === 'login' ? '登录成功' : '注册成功');
      navigate('/');
      window.location.reload();
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-login">
      <div className="login-card">
        <div className="login-header">
          <span className="login-logo">👘</span>
          <h1>衣·非遗商品</h1>
          <p>匠心传承，衣脉相承</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            placeholder="手机号"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            className="login-input"
          />
          <input
            type="password"
            placeholder="密码"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="login-input"
          />
          {mode === 'register' && (
            <input
              type="text"
              placeholder="昵称（选填）"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              className="login-input"
            />
          )}
          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
          </button>
        </form>

        <p className="switch-mode">
          <span onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? '没有账号？去注册' : '已有账号？去登录'}
          </span>
        </p>
      </div>
    </div>
  );
}
