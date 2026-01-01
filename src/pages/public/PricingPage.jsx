import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import pb from '../../lib/pocketbase';

export default function PricingPage() {
  const { t, getLocalized, language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const records = await pb.collection('subscription_plans').getFullList({
        filter: 'is_active = true',
        sort: 'sort_order',
      });
      setPlans(records);
    } catch (error) {
      console.error('Failed to load plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat(language === 'zh-TW' ? 'zh-TW' : 'en-US', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getTypeLabel = (type) => {
    const labels = {
      monthly: t('pricing.perMonth'),
      yearly: t('pricing.perYear'),
      credits: '',
    };
    return labels[type] || '';
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="display-5 fw-bold">{t('pricing.title')}</h1>
        <p className="lead text-muted">{t('pricing.subtitle')}</p>
      </div>

      <Row className="g-4 justify-content-center">
        {plans.map((plan, index) => {
          const isPopular = index === 1; // 第二個方案標記為熱門
          const features = getLocalized(plan.features) || [];

          return (
            <Col md={6} lg={3} key={plan.id}>
              <Card
                className={`h-100 ${isPopular ? 'border-primary shadow-lg' : 'shadow-sm'}`}
                style={isPopular ? { transform: 'scale(1.05)' } : {}}
              >
                {isPopular && (
                  <div className="bg-primary text-white text-center py-2 small fw-bold">
                    {t('pricing.popular')}
                  </div>
                )}
                <Card.Body className="d-flex flex-column p-4">
                  <div className="text-center mb-4">
                    <h4 className="fw-bold">{getLocalized(plan.name)}</h4>
                    <p className="text-muted small">{getLocalized(plan.description)}</p>
                    <div className="mt-3">
                      {plan.price === 0 ? (
                        <span className="display-6 fw-bold">{t('pricing.free')}</span>
                      ) : (
                        <>
                          <span className="display-6 fw-bold">{formatPrice(plan.price)}</span>
                          <span className="text-muted">{getTypeLabel(plan.type)}</span>
                        </>
                      )}
                    </div>
                    {plan.type === 'credits' && plan.credits_amount > 0 && (
                      <Badge bg="info" className="mt-2">
                        {plan.credits_amount} 點
                      </Badge>
                    )}
                  </div>

                  <hr />

                  <ul className="list-unstyled flex-grow-1">
                    {Array.isArray(features) &&
                      features.map((feature, i) => (
                        <li key={i} className="mb-2 d-flex align-items-start">
                          <i className="bi bi-check-circle-fill text-success me-2 mt-1"></i>
                          <span>{feature}</span>
                        </li>
                      ))}
                  </ul>

                  <Button
                    as={Link}
                    to={isAuthenticated ? '/app' : '/register'}
                    variant={isPopular ? 'primary' : 'outline-primary'}
                    className="w-100 mt-3"
                  >
                    {t('pricing.choosePlan')}
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* FAQ 或其他資訊 */}
      <div className="text-center mt-5 pt-5">
        <h4 className="mb-3">有任何問題嗎？</h4>
        <p className="text-muted">
          歡迎隨時
          <a href="mailto:support@adcreator.com" className="text-primary">
            聯絡我們
          </a>
          ，我們很樂意為您解答。
        </p>
      </div>
    </Container>
  );
}
