import { Dropdown, Navbar } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AppHeader() {
  const { user, logout } = useAuth();
  const { t, language, changeLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const languageLabels = {
    'zh-TW': '繁體中文',
    en: 'English',
  };

  return (
    <Navbar bg="white" className="shadow-sm px-4 py-2">
      <div className="flex-grow-1"></div>

      <div className="d-flex align-items-center gap-3">
        {/* 語言切換 */}
        <Dropdown>
          <Dropdown.Toggle variant="light" size="sm" id="header-language-dropdown">
            <i className="bi bi-globe me-1"></i>
            {languageLabels[language]}
          </Dropdown.Toggle>
          <Dropdown.Menu align="end">
            <Dropdown.Item active={language === 'zh-TW'} onClick={() => changeLanguage('zh-TW')}>
              繁體中文
            </Dropdown.Item>
            <Dropdown.Item active={language === 'en'} onClick={() => changeLanguage('en')}>
              English
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>

        {/* 用戶選單 */}
        <Dropdown>
          <Dropdown.Toggle variant="light" id="header-user-dropdown" className="d-flex align-items-center">
            <div
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2"
              style={{ width: '32px', height: '32px' }}
            >
              {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="d-none d-md-inline">{user?.name || user?.email}</span>
          </Dropdown.Toggle>
          <Dropdown.Menu align="end">
            <Dropdown.Header>
              <div className="fw-bold">{user?.name}</div>
              <small className="text-muted">{user?.email}</small>
            </Dropdown.Header>
            <Dropdown.Divider />
            <Dropdown.Item href="/app/settings">
              <i className="bi bi-gear me-2"></i>
              {t('nav.settings')}
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item onClick={handleLogout} className="text-danger">
              <i className="bi bi-box-arrow-right me-2"></i>
              {t('nav.logout')}
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </Navbar>
  );
}
