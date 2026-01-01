import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useLanguage } from '../../contexts/LanguageContext';
import { useState, useEffect } from 'react';
import pb from '../../lib/pocketbase';

export default function LandingPage() {
  const { t, getLocalized } = useLanguage();
  const [industries, setIndustries] = useState([]);

  useEffect(() => {
    loadIndustries();
  }, []);

  const loadIndustries = async () => {
    try {
      const records = await pb.collection('industries').getFullList({
        filter: 'is_active = true',
        sort: 'sort_order',
      });
      setIndustries(records.slice(0, 8));
    } catch (error) {
      console.error('Failed to load industries:', error);
    }
  };

  const features = [
    {
      icon: 'bi-robot',
      title: t('landing.features.ai.title'),
      desc: t('landing.features.ai.desc'),
    },
    {
      icon: 'bi-display',
      title: t('landing.features.platforms.title'),
      desc: t('landing.features.platforms.desc'),
    },
    {
      icon: 'bi-chat-dots',
      title: t('landing.features.chat.title'),
      desc: t('landing.features.chat.desc'),
    },
    {
      icon: 'bi-palette',
      title: t('landing.features.brand.title'),
      desc: t('landing.features.brand.desc'),
    },
  ];

  const platforms = [
    { name: 'Meta', icon: 'bi-meta', color: '#1877F2' },
    { name: 'Google', icon: 'bi-google', color: '#4285F4' },
    { name: 'LINE', icon: 'bi-line', color: '#00B900' },
    { name: 'TikTok', icon: 'bi-tiktok', color: '#000000' },
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="bg-primary text-white py-5" style={{ minHeight: '80vh' }}>
        <Container className="py-5">
          <Row className="align-items-center">
            <Col lg={6} className="mb-5 mb-lg-0">
              <h1 className="display-4 fw-bold mb-4">{t('landing.hero.title')}</h1>
              <p className="lead mb-4 opacity-90">{t('landing.hero.subtitle')}</p>
              <div className="d-flex gap-3 flex-wrap">
                <Button as={Link} to="/register" variant="light" size="lg" className="px-4">
                  {t('landing.hero.cta')}
                </Button>
                <Button
                  as={Link}
                  to="/pricing"
                  variant="outline-light"
                  size="lg"
                  className="px-4"
                >
                  {t('landing.hero.secondaryCta')}
                </Button>
              </div>

              {/* 支援的平台 */}
              <div className="mt-5">
                <p className="small opacity-75 mb-3">支援的廣告平台</p>
                <div className="d-flex gap-4">
                  {platforms.map((platform) => (
                    <div key={platform.name} className="text-center">
                      <i className={`bi ${platform.icon} fs-3`}></i>
                      <div className="small mt-1">{platform.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Col>
            <Col lg={6}>
              <div className="bg-white rounded-4 shadow-lg p-4 text-dark">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-primary rounded-circle me-2" style={{ width: 12, height: 12 }}></div>
                  <div className="bg-warning rounded-circle me-2" style={{ width: 12, height: 12 }}></div>
                  <div className="bg-success rounded-circle" style={{ width: 12, height: 12 }}></div>
                </div>
                <div className="bg-light rounded p-3 mb-3">
                  <div className="d-flex align-items-center mb-2">
                    <i className="bi bi-robot text-primary me-2"></i>
                    <span className="fw-bold">AI 正在生成...</span>
                  </div>
                  <div className="bg-white rounded p-3 shadow-sm">
                    <div className="fw-bold text-primary mb-2">限時優惠 | 全館85折</div>
                    <p className="small mb-2">
                      新年換新裝！精選商品限時特惠，滿額再享免運。立即選購，把握優惠時機！
                    </p>
                    <Button size="sm" variant="primary">
                      立即選購
                    </Button>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <span className="badge bg-success">
                    <i className="bi bi-check me-1"></i>文案已生成
                  </span>
                  <span className="badge bg-info">
                    <i className="bi bi-image me-1"></i>圖片生成中
                  </span>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section className="py-5">
        <Container className="py-5">
          <div className="text-center mb-5">
            <h2 className="display-6 fw-bold">{t('landing.features.title')}</h2>
          </div>
          <Row className="g-4">
            {features.map((feature, index) => (
              <Col md={6} lg={3} key={index}>
                <Card className="h-100 border-0 shadow-sm text-center p-4">
                  <Card.Body>
                    <div
                      className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                      style={{ width: 64, height: 64 }}
                    >
                      <i className={`bi ${feature.icon} fs-3 text-primary`}></i>
                    </div>
                    <h5 className="fw-bold">{feature.title}</h5>
                    <p className="text-muted mb-0">{feature.desc}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Industries Section */}
      <section className="py-5 bg-light">
        <Container className="py-5">
          <div className="text-center mb-5">
            <h2 className="display-6 fw-bold">{t('landing.industries.title')}</h2>
            <p className="lead text-muted">{t('landing.industries.subtitle')}</p>
          </div>
          <Row className="g-3 justify-content-center">
            {industries.map((industry) => (
              <Col xs={6} md={4} lg={3} key={industry.id}>
                <Card className="h-100 border-0 shadow-sm text-center py-4">
                  <Card.Body>
                    <i className={`bi ${industry.icon || 'bi-building'} fs-2 text-primary mb-2`}></i>
                    <h6 className="mb-0">{getLocalized(industry.name)}</h6>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="py-5 bg-dark text-white">
        <Container className="py-5 text-center">
          <h2 className="display-6 fw-bold mb-3">{t('landing.cta.title')}</h2>
          <p className="lead mb-4 opacity-75">{t('landing.cta.subtitle')}</p>
          <Button as={Link} to="/register" variant="primary" size="lg" className="px-5">
            {t('landing.cta.button')}
          </Button>
        </Container>
      </section>
    </>
  );
}
