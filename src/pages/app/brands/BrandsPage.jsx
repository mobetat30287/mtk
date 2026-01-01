import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';
import pb from '../../../lib/pocketbase';

export default function BrandsPage() {
  const { user } = useAuth();
  const { t, getLocalized } = useLanguage();
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      const records = await pb.collection('brand_profiles').getFullList({
        filter: `user = "${user.id}"`,
        sort: '-created',
        expand: 'industry',
      });
      setBrands(records);
    } catch (error) {
      console.error('Failed to load brands:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('確定要刪除這個品牌嗎？')) return;

    try {
      await pb.collection('brand_profiles').delete(id);
      setBrands(brands.filter((b) => b.id !== id));
    } catch (error) {
      console.error('Failed to delete brand:', error);
      alert('刪除失敗');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-building me-2"></i>
          {t('brand.title')}
        </h2>
        <Button as={Link} to="/app/brands/new" variant="primary">
          <i className="bi bi-plus-lg me-2"></i>
          {t('brand.create')}
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : brands.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <Card.Body className="text-center py-5">
            <i className="bi bi-building display-1 text-muted"></i>
            <h5 className="mt-3">尚無品牌資料</h5>
            <p className="text-muted">新增您的品牌資訊以便生成更精準的廣告內容</p>
            <Button as={Link} to="/app/brands/new" variant="primary">
              新增品牌
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-4">
          {brands.map((brand) => (
            <Col md={6} lg={4} key={brand.id}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Body>
                  <div className="d-flex align-items-start mb-3">
                    {brand.logo ? (
                      <img
                        src={pb.files.getUrl(brand, brand.logo, { thumb: '100x100' })}
                        alt={brand.company_name}
                        className="rounded me-3"
                        style={{ width: 60, height: 60, objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        className="bg-primary bg-opacity-10 rounded d-flex align-items-center justify-content-center me-3"
                        style={{ width: 60, height: 60 }}
                      >
                        <i className="bi bi-building fs-4 text-primary"></i>
                      </div>
                    )}
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start">
                        <h5 className="mb-1">{brand.company_name}</h5>
                        {brand.is_default && (
                          <Badge bg="primary" className="ms-2">
                            預設
                          </Badge>
                        )}
                      </div>
                      <small className="text-muted">
                        {brand.expand?.industry
                          ? getLocalized(brand.expand.industry.name)
                          : '未分類'}
                      </small>
                    </div>
                  </div>

                  {brand.description && (
                    <p className="text-muted small mb-3" style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}>
                      {brand.description}
                    </p>
                  )}

                  {brand.website && (
                    <a
                      href={brand.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="small text-primary d-block mb-3"
                    >
                      <i className="bi bi-link-45deg me-1"></i>
                      {brand.website}
                    </a>
                  )}

                  <div className="d-flex gap-2">
                    <Button
                      as={Link}
                      to={`/app/brands/${brand.id}/edit`}
                      variant="outline-primary"
                      size="sm"
                      className="flex-grow-1"
                    >
                      <i className="bi bi-pencil me-1"></i>
                      編輯
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(brand.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
