import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Form, Button, Alert, Row, Col, InputGroup } from 'react-bootstrap';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';
import pb from '../../../lib/pocketbase';

export default function BrandFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, getLocalized } = useLanguage();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [industries, setIndustries] = useState([]);
  const [logoPreview, setLogoPreview] = useState(null);

  const [formData, setFormData] = useState({
    company_name: '',
    website: '',
    industry: '',
    description: '',
    brand_voice: '',
    keywords: '',
    is_default: false,
  });
  const [logoFile, setLogoFile] = useState(null);

  useEffect(() => {
    loadIndustries();
    if (isEdit) {
      loadBrand();
    }
  }, [id]);

  const loadIndustries = async () => {
    try {
      const records = await pb.collection('industries').getFullList({
        filter: 'is_active = true',
        sort: 'sort_order',
      });
      setIndustries(records);
    } catch (error) {
      console.error('Failed to load industries:', error);
    }
  };

  const loadBrand = async () => {
    try {
      const record = await pb.collection('brand_profiles').getOne(id);
      setFormData({
        company_name: record.company_name || '',
        website: record.website || '',
        industry: record.industry || '',
        description: record.description || '',
        brand_voice: record.brand_voice || '',
        keywords: record.keywords?.join(', ') || '',
        is_default: record.is_default || false,
      });
      if (record.logo) {
        setLogoPreview(pb.files.getUrl(record, record.logo, { thumb: '200x200' }));
      }
    } catch (error) {
      console.error('Failed to load brand:', error);
      setError('載入資料失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const data = new FormData();
      data.append('user', user.id);
      data.append('company_name', formData.company_name);
      data.append('website', formData.website);
      data.append('industry', formData.industry);
      data.append('description', formData.description);
      data.append('brand_voice', formData.brand_voice);
      data.append('is_default', formData.is_default);

      // 處理關鍵字
      if (formData.keywords) {
        const keywordsArray = formData.keywords.split(',').map((k) => k.trim()).filter(Boolean);
        data.append('keywords', JSON.stringify(keywordsArray));
      }

      if (logoFile) {
        data.append('logo', logoFile);
      }

      if (isEdit) {
        await pb.collection('brand_profiles').update(id, data);
      } else {
        await pb.collection('brand_profiles').create(data);
      }

      navigate('/app/brands');
    } catch (error) {
      console.error('Failed to save brand:', error);
      setError('儲存失敗：' + (error.message || '未知錯誤'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-building me-2"></i>
          {isEdit ? t('brand.edit') : t('brand.create')}
        </h2>
        <Link to="/app/brands" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-2"></i>
          返回列表
        </Link>
      </div>

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>{t('brand.companyName')} *</Form.Label>
                  <Form.Control
                    type="text"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleChange}
                    required
                    placeholder="請輸入公司或品牌名稱"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('brand.website')}</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <i className="bi bi-globe"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="https://www.example.com"
                    />
                  </InputGroup>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('brand.industry')}</Form.Label>
                  <Form.Select name="industry" value={formData.industry} onChange={handleChange}>
                    <option value="">請選擇產業</option>
                    {industries.map((industry) => (
                      <option key={industry.id} value={industry.id}>
                        {getLocalized(industry.name)}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('brand.description')}</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="簡單描述您的品牌定位和特色"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('brand.brandVoice')}</Form.Label>
                  <Form.Control
                    type="text"
                    name="brand_voice"
                    value={formData.brand_voice}
                    onChange={handleChange}
                    placeholder="例如：專業、友善、活潑、高端"
                  />
                  <Form.Text className="text-muted">描述您品牌的語氣和風格</Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t('brand.keywords')}</Form.Label>
                  <Form.Control
                    type="text"
                    name="keywords"
                    value={formData.keywords}
                    onChange={handleChange}
                    placeholder="關鍵字1, 關鍵字2, 關鍵字3"
                  />
                  <Form.Text className="text-muted">用逗號分隔多個關鍵字</Form.Text>
                </Form.Group>
              </Col>

              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>{t('brand.logo')}</Form.Label>
                  <div className="text-center p-4 border rounded bg-light mb-2">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="rounded"
                        style={{ maxWidth: '150px', maxHeight: '150px', objectFit: 'contain' }}
                      />
                    ) : (
                      <div className="text-muted">
                        <i className="bi bi-image display-4"></i>
                        <p className="mt-2 mb-0 small">上傳品牌 Logo</p>
                      </div>
                    )}
                  </div>
                  <Form.Control type="file" accept="image/*" onChange={handleFileChange} />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    name="is_default"
                    label={t('brand.setDefault')}
                    checked={formData.is_default}
                    onChange={handleChange}
                  />
                  <Form.Text className="text-muted">設為預設後，建立新專案時會自動選擇此品牌</Form.Text>
                </Form.Group>
              </Col>
            </Row>

            <hr className="my-4" />

            <div className="d-flex gap-2">
              <Button variant="primary" type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    儲存中...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg me-2"></i>
                    儲存
                  </>
                )}
              </Button>
              <Link to="/app/brands" className="btn btn-secondary">
                取消
              </Link>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}
