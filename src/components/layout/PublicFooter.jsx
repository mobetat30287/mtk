import { Link } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';
import { useLanguage } from '../../contexts/LanguageContext';

export default function PublicFooter() {
  const { t } = useLanguage();

  return (
    <footer className="bg-dark text-light py-5">
      <Container>
        <Row>
          <Col md={4} className="mb-4 mb-md-0">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-lightning-charge-fill me-2"></i>
              AdCreator
            </h5>
            <p className="text-muted">AI 驅動的廣告素材製作平台，讓創意更簡單。</p>
          </Col>
          <Col md={2} className="mb-4 mb-md-0">
            <h6 className="fw-bold mb-3">產品</h6>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/pricing" className="text-muted text-decoration-none">
                  {t('nav.pricing')}
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/register" className="text-muted text-decoration-none">
                  免費試用
                </Link>
              </li>
            </ul>
          </Col>
          <Col md={2} className="mb-4 mb-md-0">
            <h6 className="fw-bold mb-3">支援</h6>
            <ul className="list-unstyled">
              <li className="mb-2">
                <a href="#" className="text-muted text-decoration-none">
                  使用說明
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-muted text-decoration-none">
                  {t('footer.contact')}
                </a>
              </li>
            </ul>
          </Col>
          <Col md={2} className="mb-4 mb-md-0">
            <h6 className="fw-bold mb-3">法律</h6>
            <ul className="list-unstyled">
              <li className="mb-2">
                <a href="#" className="text-muted text-decoration-none">
                  {t('footer.terms')}
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-muted text-decoration-none">
                  {t('footer.privacy')}
                </a>
              </li>
            </ul>
          </Col>
          <Col md={2}>
            <h6 className="fw-bold mb-3">社群</h6>
            <div className="d-flex gap-3">
              <a href="#" className="text-muted fs-5">
                <i className="bi bi-facebook"></i>
              </a>
              <a href="#" className="text-muted fs-5">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="#" className="text-muted fs-5">
                <i className="bi bi-linkedin"></i>
              </a>
            </div>
          </Col>
        </Row>
        <hr className="my-4 border-secondary" />
        <Row>
          <Col className="text-center text-muted">
            <small>{t('footer.copyright')}</small>
          </Col>
        </Row>
      </Container>
    </footer>
  );
}
