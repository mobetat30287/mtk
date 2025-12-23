import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Sidebar() {
  const { logout } = useAuth();

  const menuItems = [
    { path: '/admin', icon: 'bi-speedometer2', label: '儀表板', end: true },
    { path: '/admin/users', icon: 'bi-people', label: '會員管理' },
    { path: '/admin/settings', icon: 'bi-gear', label: '系統設定' },
  ];

  return (
    <aside
      className="bg-dark text-white d-flex flex-column"
      style={{ width: '250px', minHeight: '100vh' }}
    >
      {/* Logo */}
      <div className="p-3 border-bottom border-secondary">
        <h4 className="m-0">
          <i className="bi bi-grid-fill me-2"></i>
          管理後台
        </h4>
      </div>

      {/* 導覽選單 */}
      <nav className="flex-grow-1 p-2">
        <ul className="nav flex-column">
          {menuItems.map((item) => (
            <li className="nav-item" key={item.path}>
              <NavLink
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link text-white d-flex align-items-center py-2 px-3 rounded mb-1 ${
                    isActive ? 'bg-primary' : ''
                  }`
                }
                style={{ transition: 'background-color 0.2s' }}
              >
                <i className={`bi ${item.icon} me-2`}></i>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* 登出按鈕 */}
      <div className="p-3 border-top border-secondary">
        <button className="btn btn-outline-light w-100" onClick={logout}>
          <i className="bi bi-box-arrow-left me-2"></i>
          登出
        </button>
      </div>
    </aside>
  );
}
