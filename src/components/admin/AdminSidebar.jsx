import { NavLink } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AdminSidebar() {
  const { t } = useLanguage();

  const menuItems = [
    { path: '/admin', icon: 'bi-speedometer2', label: t('admin.dashboard'), end: true },
    { path: '/admin/users', icon: 'bi-people', label: t('admin.users') },
    { path: '/admin/plans', icon: 'bi-credit-card', label: t('admin.plans') },
    { path: '/admin/industries', icon: 'bi-building', label: t('admin.industries') },
    { path: '/admin/platforms', icon: 'bi-display', label: t('admin.platforms') },
    { path: '/admin/api-configs', icon: 'bi-gear', label: t('admin.apiConfigs') },
  ];

  return (
    <div
      className="bg-dark text-white d-flex flex-column"
      style={{ width: '250px', minHeight: '100vh' }}
    >
      {/* Logo */}
      <div className="p-3 border-bottom border-secondary">
        <NavLink to="/admin" className="text-white text-decoration-none d-flex align-items-center">
          <i className="bi bi-lightning-charge-fill fs-4 me-2"></i>
          <span className="fw-bold fs-5">AdCreator</span>
          <span className="badge bg-danger ms-2">Admin</span>
        </NavLink>
      </div>

      {/* 選單 */}
      <Nav className="flex-column px-2 py-3 flex-grow-1">
        {menuItems.map((item) => (
          <Nav.Link
            key={item.path}
            as={NavLink}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `text-white rounded mb-1 ${isActive ? 'bg-primary' : 'hover-bg-secondary'}`
            }
          >
            <i className={`bi ${item.icon} me-2`}></i>
            {item.label}
          </Nav.Link>
        ))}
      </Nav>

      {/* 底部連結 */}
      <div className="p-3 border-top border-secondary">
        <Nav.Link as={NavLink} to="/app" className="text-muted small">
          <i className="bi bi-arrow-left me-2"></i>
          返回應用程式
        </Nav.Link>
        <Nav.Link as={NavLink} to="/" className="text-muted small">
          <i className="bi bi-house me-2"></i>
          返回首頁
        </Nav.Link>
      </div>
    </div>
  );
}
