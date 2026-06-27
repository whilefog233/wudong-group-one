import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const loc = useLocation();
  const isActive = (path: string) => loc.pathname === path || loc.pathname.startsWith(path + '/');

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          👘 衣·非遗商品
        </Link>
        <div className="nav-links">
          <Link to="/list" className={isActive('/list') || loc.pathname === '/' ? 'active' : ''}>
            商品列表
          </Link>
          <Link to="/cart" className={isActive('/cart') ? 'active' : ''}>
            🛒 购物车
          </Link>
          <Link to="/favorites" className={isActive('/favorites') ? 'active' : ''}>
            ❤️ 我的收藏
          </Link>
          <Link to="/orders" className={isActive('/orders') ? 'active' : ''}>
            📋 我的订单
          </Link>
          <Link to="/evaluations" className={isActive('/evaluations') ? 'active' : ''}>
            💬 我的评价
          </Link>
          <Link to="/login" className={isActive('/login') ? 'active' : ''}>
            👤 登录
          </Link>
        </div>
      </div>
    </nav>
  );
}
