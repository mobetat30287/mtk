import { NavLink } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AppSidebar() {
  const { t } = useLanguage();

  const menuItems = [
    { path: '/app', icon: 'bi-speedometer2', label: t('nav.dashboard'), end: true },
    { path: '/app/create', icon: 'bi-plus-circle', label: t('nav.create') },
    { path: '/app/projects', icon: 'bi-folder', label: t('nav.projects') },
    { path: '/app/brands', icon: 'bi-building', label: t('nav.brands') },
    { path: '/app/settings', icon: 'bi-gear', label: t('nav.settings') },
  ];

  return (
    <div
      className="bg-dark text-white d-flex flex-column"
      style={{ width: '250px', minHeight: '100vh' }}
    >
      {/* Logo */}
      <div className="p-3 border-bottom border-secondary">
        <NavLink to="/" className="text-white text-decoration-none d-flex align-items-center">
          <i className="bi bi-lightning-charge-fill fs-4 me-2"></i>
          <span className="fw-bold fs-5">AdCreator</span>
        </NavLink>
      </div>

      {/* 新增廣告按鈕 */}
      <div className="p-3">
        <NavLink
          to="/app/create"
          className="btn btn-primary w-100 d-flex align-items-center justify-content-center"
        >
          <i className="bi bi-plus-lg me-2"></i>
          {t('dashboard.createNew')}
        </NavLink>
      </div>

      {/* 選單 */}
      <Nav className="flex-column px-2 flex-grow-1">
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
        <Nav.Link as={NavLink} to="/" className="text-muted small">
          <i className="bi bi-box-arrow-left me-2"></i>
          返回首頁
        </Nav.Link>
      </div>
    </div>
  );
}
