import { useState } from 'react';
import { Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';

export default function SettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const { t, language, changeLanguage } = useLanguage();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      await updateProfile({ name: formData.name });
      setMessage({ type: 'success', text: '個人資料已更新' });
    } catch (error) {
      console.error('Failed to update profile:', error);
      setMessage({ type: 'danger', text: '更新失敗：' + error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="mb-4">
        <i className="bi bi-gear me-2"></i>
        {t('settings.title')}
      </h2>

      <Row>
        <Col lg={8}>
          {/* 個人資料 */}
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-transparent border-0 pt-4 px-4">
              <h5 className="mb-0">{t('settings.profile')}</h5>
            </Card.Header>
            <Card.Body className="px-4 pb-4">
              {message.text && <Alert variant={message.type}>{message.text}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>{t('auth.name')}</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('auth.email')}</Form.Label>
                  <Form.Control type="email" value={formData.email} disabled />
                  <Form.Text className="text-muted">電子信箱無法更改</Form.Text>
                </Form.Group>

                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? '儲存中...' : t('common.save')}
                </Button>
              </Form>
            </Card.Body>
          </Card>

          {/* 語言設定 */}
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-transparent border-0 pt-4 px-4">
              <h5 className="mb-0">{t('settings.language')}</h5>
            </Card.Header>
            <Card.Body className="px-4 pb-4">
              <Form.Group>
                <Form.Label>選擇語言</Form.Label>
                <Form.Select value={language} onChange={(e) => changeLanguage(e.target.value)}>
                  <option value="zh-TW">繁體中文</option>
                  <option value="en">English</option>
                </Form.Select>
              </Form.Group>
            </Card.Body>
          </Card>

          {/* 訂閱狀態 */}
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-transparent border-0 pt-4 px-4">
              <h5 className="mb-0">{t('settings.subscription')}</h5>
            </Card.Header>
            <Card.Body className="px-4 pb-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-1">免費方案</h6>
                  <p className="text-muted mb-0">目前使用免費方案</p>
                </div>
                <Button variant="outline-primary" href="/pricing">
                  升級方案
                </Button>
              </div>
            </Card.Body>
          </Card>

          {/* 危險操作 */}
          <Card className="border-0 shadow-sm border-danger">
            <Card.Header className="bg-transparent border-0 pt-4 px-4">
              <h5 className="mb-0 text-danger">危險操作</h5>
            </Card.Header>
            <Card.Body className="px-4 pb-4">
              <p className="text-muted">登出帳號或刪除帳號</p>
              <Button variant="outline-danger" onClick={logout}>
                <i className="bi bi-box-arrow-right me-2"></i>
                登出
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
