import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Row, Col, Form, Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';
import pb from '../../../lib/pocketbase';

export default function CreateFlowPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, getLocalized } = useLanguage();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 資料
  const [brands, setBrands] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [formats, setFormats] = useState([]);

  // 表單狀態
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    platform: '',
    format: '',
    objective: 'awareness',
    customPrompt: '',
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (formData.platform) {
      loadFormats(formData.platform);
    }
  }, [formData.platform]);

  const loadInitialData = async () => {
    try {
      const [brandsData, platformsData] = await Promise.all([
        pb.collection('brand_profiles').getFullList({
          filter: `user = "${user.id}"`,
          sort: '-is_default,-created',
        }),
        pb.collection('ad_platforms').getFullList({
          filter: 'is_active = true',
          sort: 'name',
        }),
      ]);

      setBrands(brandsData);
      setPlatforms(platformsData);

      // 自動選擇預設品牌
      const defaultBrand = brandsData.find((b) => b.is_default);
      if (defaultBrand) {
        setFormData((prev) => ({ ...prev, brand: defaultBrand.id }));
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      setError('載入資料失敗');
    } finally {
      setLoading(false);
    }
  };

  const loadFormats = async (platformId) => {
    try {
      const records = await pb.collection('ad_formats').getFullList({
        filter: `platform = "${platformId}" && is_active = true`,
        sort: 'name',
      });
      setFormats(records);
    } catch (error) {
      console.error('Failed to load formats:', error);
    }
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.brand || brands.length === 0;
      case 2:
        return formData.platform && formData.format;
      case 3:
        return formData.objective;
      case 4:
        return formData.name;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      const project = await pb.collection('projects').create({
        user: user.id,
        name: formData.name,
        brand: formData.brand || null,
        platform: formData.platform,
        format: formData.format,
        objective: formData.objective,
        status: 'draft',
      });

      navigate(`/app/projects/${project.id}`);
    } catch (error) {
      console.error('Failed to create project:', error);
      setError('建立專案失敗：' + error.message);
      setLoading(false);
    }
  };

  const objectives = [
    { value: 'awareness', label: t('create.objectives.awareness'), icon: 'bi-eye' },
    { value: 'traffic', label: t('create.objectives.traffic'), icon: 'bi-cursor' },
    { value: 'conversion', label: t('create.objectives.conversion'), icon: 'bi-cart-check' },
    { value: 'engagement', label: t('create.objectives.engagement'), icon: 'bi-hand-thumbs-up' },
  ];

  const platformIcons = {
    meta: 'bi-meta',
    google: 'bi-google',
    line: 'bi-line',
    tiktok: 'bi-tiktok',
  };

  if (loading && step === 1) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">載入中...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4">
        <i className="bi bi-plus-circle me-2"></i>
        {t('create.title')}
      </h2>

      {/* 步驟指示器 */}
      <div className="d-flex justify-content-between mb-4">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`flex-grow-1 ${s < 4 ? 'me-2' : ''}`}
            style={{ cursor: s < step ? 'pointer' : 'default' }}
            onClick={() => s < step && setStep(s)}
          >
            <div
              className={`rounded-pill text-center py-2 ${
                s === step ? 'bg-primary text-white' : s < step ? 'bg-success text-white' : 'bg-light text-muted'
              }`}
            >
              {s < step ? <i className="bi bi-check"></i> : s}
              <span className="ms-2 d-none d-md-inline">
                {s === 1 && t('create.steps.brand')}
                {s === 2 && t('create.steps.platform')}
                {s === 3 && t('create.steps.objective')}
                {s === 4 && '專案資訊'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          {/* Step 1: 選擇品牌 */}
          {step === 1 && (
            <div>
              <h4 className="mb-4">{t('create.selectBrand')}</h4>
              {brands.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-building display-4 text-muted"></i>
                  <p className="mt-3">尚未建立品牌資料</p>
                  <p className="text-muted small">您可以跳過此步驟，或先建立品牌資料</p>
                </div>
              ) : (
                <Row className="g-3">
                  {brands.map((brand) => (
                    <Col md={6} lg={4} key={brand.id}>
                      <Card
                        className={`h-100 cursor-pointer ${formData.brand === brand.id ? 'border-primary' : ''}`}
                        onClick={() => handleChange('brand', brand.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <Card.Body className="d-flex align-items-center">
                          {brand.logo ? (
                            <img
                              src={pb.files.getUrl(brand, brand.logo, { thumb: '80x80' })}
                              alt=""
                              className="rounded me-3"
                              style={{ width: 50, height: 50, objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              className="bg-primary bg-opacity-10 rounded d-flex align-items-center justify-content-center me-3"
                              style={{ width: 50, height: 50 }}
                            >
                              <i className="bi bi-building text-primary"></i>
                            </div>
                          )}
                          <div>
                            <div className="fw-medium">{brand.company_name}</div>
                            <small className="text-muted">{brand.industry}</small>
                          </div>
                          {formData.brand === brand.id && (
                            <i className="bi bi-check-circle-fill text-primary ms-auto"></i>
                          )}
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              )}
            </div>
          )}

          {/* Step 2: 選擇平台和格式 */}
          {step === 2 && (
            <div>
              <h4 className="mb-4">{t('create.selectPlatform')}</h4>
              <Row className="g-3 mb-4">
                {platforms.map((platform) => (
                  <Col xs={6} md={3} key={platform.id}>
                    <Card
                      className={`h-100 text-center ${formData.platform === platform.id ? 'border-primary' : ''}`}
                      onClick={() => {
                        handleChange('platform', platform.id);
                        handleChange('format', '');
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <Card.Body className="py-4">
                        <i className={`bi ${platformIcons[platform.code] || 'bi-display'} display-4`}></i>
                        <div className="mt-2 fw-medium">{platform.name}</div>
                        {formData.platform === platform.id && (
                          <i className="bi bi-check-circle-fill text-primary mt-2"></i>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>

              {formData.platform && formats.length > 0 && (
                <>
                  <h5 className="mb-3">{t('create.selectFormat')}</h5>
                  <Row className="g-3">
                    {formats.map((format) => (
                      <Col md={6} lg={4} key={format.id}>
                        <Card
                          className={`h-100 ${formData.format === format.id ? 'border-primary' : ''}`}
                          onClick={() => handleChange('format', format.id)}
                          style={{ cursor: 'pointer' }}
                        >
                          <Card.Body>
                            <div className="d-flex justify-content-between">
                              <span className="fw-medium">{getLocalized(format.name)}</span>
                              <span className="badge bg-info">{format.type}</span>
                            </div>
                            <small className="text-muted">
                              {format.dimensions?.width} x {format.dimensions?.height}
                            </small>
                            {formData.format === format.id && (
                              <i className="bi bi-check-circle-fill text-primary float-end"></i>
                            )}
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </>
              )}
            </div>
          )}

          {/* Step 3: 選擇目標 */}
          {step === 3 && (
            <div>
              <h4 className="mb-4">{t('create.selectObjective')}</h4>
              <Row className="g-3">
                {objectives.map((obj) => (
                  <Col md={6} key={obj.value}>
                    <Card
                      className={`h-100 ${formData.objective === obj.value ? 'border-primary' : ''}`}
                      onClick={() => handleChange('objective', obj.value)}
                      style={{ cursor: 'pointer' }}
                    >
                      <Card.Body className="d-flex align-items-center">
                        <div
                          className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3"
                          style={{ width: 50, height: 50 }}
                        >
                          <i className={`bi ${obj.icon} fs-4 text-primary`}></i>
                        </div>
                        <div className="flex-grow-1">
                          <div className="fw-medium">{obj.label}</div>
                        </div>
                        {formData.objective === obj.value && (
                          <i className="bi bi-check-circle-fill text-primary"></i>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          )}

          {/* Step 4: 專案資訊 */}
          {step === 4 && (
            <div>
              <h4 className="mb-4">專案資訊</h4>
              <Form.Group className="mb-4">
                <Form.Label>專案名稱 *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="例如：2024 新年促銷活動"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>額外說明 (選填)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={formData.customPrompt}
                  onChange={(e) => handleChange('customPrompt', e.target.value)}
                  placeholder="描述您希望廣告傳達的訊息、特別的要求或限制..."
                />
              </Form.Group>
            </div>
          )}

          {/* 導覽按鈕 */}
          <div className="d-flex justify-content-between mt-4 pt-4 border-top">
            <Button variant="outline-secondary" onClick={handleBack} disabled={step === 1}>
              <i className="bi bi-arrow-left me-2"></i>
              {t('common.prev')}
            </Button>
            <Button variant="primary" onClick={handleNext} disabled={!canProceed() || loading}>
              {loading ? (
                <Spinner animation="border" size="sm" />
              ) : step === 4 ? (
                <>
                  建立專案
                  <i className="bi bi-check-lg ms-2"></i>
                </>
              ) : (
                <>
                  {t('common.next')}
                  <i className="bi bi-arrow-right ms-2"></i>
                </>
              )}
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
