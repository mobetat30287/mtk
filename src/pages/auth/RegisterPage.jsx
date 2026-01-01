import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 驗證
    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    if (formData.password.length < 8) {
      setError('密碼至少需要 8 個字元');
      return;
    }

    setLoading(true);

    try {
      await register(formData.email, formData.password, formData.name);
      navigate('/app');
    } catch (err) {
      console.error('Register error:', err);
      setError(err.message || t('auth.registerError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={6} lg={5} xl={4}>
          <div className="text-center mb-4">
            <Link to="/" className="text-decoration-none">
              <i className="bi bi-lightning-charge-fill fs-1 text-primary"></i>
              <h4 className="mt-2 text-dark">AdCreator</h4>
            </Link>
          </div>

          <Card className="shadow-sm border-0">
            <Card.Body className="p-4">
              <h4 className="text-center mb-4">{t('auth.register')}</h4>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>{t('auth.name')}</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="您的姓名"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('auth.email')}</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('auth.password')}</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="至少 8 個字元"
                    required
                    minLength={8}
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>{t('auth.confirmPassword')}</Form.Label>
                  <Form.Control
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="再次輸入密碼"
                    required
                  />
                </Form.Group>

                <Form.Check
                  type="checkbox"
                  className="mb-4"
                  required
                  label={
                    <span className="small">
                      我同意{' '}
                      <a href="#" className="text-primary">
                        服務條款
                      </a>{' '}
                      和{' '}
                      <a href="#" className="text-primary">
                        隱私政策
                      </a>
                    </span>
                  }
                />

                <Button type="submit" variant="primary" className="w-100" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      {t('common.loading')}
                    </>
                  ) : (
                    t('auth.register')
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>

          <p className="text-center mt-4 text-muted">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-primary">
              {t('auth.login')}
            </Link>
          </p>
        </Col>
      </Row>
    </Container>
  );
}
