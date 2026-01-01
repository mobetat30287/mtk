import { Link, NavLink } from 'react-router-dom';
import { Container, Nav, Navbar, Button, Dropdown } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function PublicNavbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t, language, changeLanguage, supportedLanguages } = useLanguage();

  const languageLabels = {
    'zh-TW': '繁體中文',
    en: 'English',
  };

  return (
    <Navbar bg="white" expand="lg" className="shadow-sm sticky-top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold text-primary">
          <i className="bi bi-lightning-charge-fill me-2"></i>
          AdCreator
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="navbar-nav" />
        <Navbar.Collapse id="navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/">
              {t('nav.home')}
            </Nav.Link>
            <Nav.Link as={NavLink} to="/pricing">
              {t('nav.pricing')}
            </Nav.Link>
          </Nav>

          <Nav className="align-items-center">
            {/* 語言切換 */}
            <Dropdown className="me-3">
              <Dropdown.Toggle variant="outline-secondary" size="sm" id="language-dropdown">
                <i className="bi bi-globe me-1"></i>
                {languageLabels[language]}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                {supportedLanguages.map((lang) => (
                  <Dropdown.Item
                    key={lang}
                    active={language === lang}
                    onClick={() => changeLanguage(lang)}
                  >
                    {languageLabels[lang]}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>

            {isAuthenticated ? (
              <Dropdown>
                <Dropdown.Toggle variant="outline-primary" id="user-dropdown">
                  <i className="bi bi-person-circle me-1"></i>
                  {user?.name || user?.email}
                </Dropdown.Toggle>
                <Dropdown.Menu align="end">
                  <Dropdown.Item as={Link} to="/app">
                    <i className="bi bi-speedometer2 me-2"></i>
                    {t('nav.dashboard')}
                  </Dropdown.Item>
                  <Dropdown.Item as={Link} to="/app/settings">
                    <i className="bi bi-gear me-2"></i>
                    {t('nav.settings')}
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={logout}>
                    <i className="bi bi-box-arrow-right me-2"></i>
                    {t('nav.logout')}
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">
                  {t('nav.login')}
                </Nav.Link>
                <Button as={Link} to="/register" variant="primary" className="ms-2">
                  {t('nav.register')}
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
