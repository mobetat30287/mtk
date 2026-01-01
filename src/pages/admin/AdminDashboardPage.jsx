import { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { useLanguage } from '../../contexts/LanguageContext';
import pb from '../../lib/pocketbase';

export default function AdminDashboardPage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    users: 0,
    projects: 0,
    brands: 0,
    usageText: 0,
    usageImage: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [users, projects, brands, usage] = await Promise.all([
        pb.collection('users').getList(1, 1),
        pb.collection('projects').getList(1, 1),
        pb.collection('brand_profiles').getList(1, 1),
        pb.collection('usage_records').getFullList(),
      ]);

      setStats({
        users: users.totalItems,
        projects: projects.totalItems,
        brands: brands.totalItems,
        usageText: usage.filter((r) => r.type === 'text').length,
        usageImage: usage.filter((r) => r.type === 'image').length,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: '總用戶數', value: stats.users, icon: 'bi-people', color: 'primary' },
    { label: '總專案數', value: stats.projects, icon: 'bi-folder', color: 'success' },
    { label: '總品牌數', value: stats.brands, icon: 'bi-building', color: 'info' },
    { label: '文案生成次數', value: stats.usageText, icon: 'bi-file-text', color: 'warning' },
    { label: '圖片生成次數', value: stats.usageImage, icon: 'bi-image', color: 'danger' },
  ];

  return (
    <div>
      <h2 className="mb-4">
        <i className="bi bi-speedometer2 me-2"></i>
        {t('admin.dashboard')}
      </h2>

      <Row className="g-4">
        {statCards.map((stat, index) => (
          <Col xs={6} lg={4} xl key={index}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="d-flex align-items-center">
                <div
                  className={`bg-${stat.color} bg-opacity-10 rounded-circle p-3 me-3`}
                  style={{ width: 56, height: 56 }}
                >
                  <i className={`bi ${stat.icon} fs-4 text-${stat.color}`}></i>
                </div>
                <div>
                  <div className="text-muted small">{stat.label}</div>
                  <div className="fs-4 fw-bold">{loading ? '-' : stat.value}</div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="mt-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body className="text-center py-5">
              <i className="bi bi-gear display-1 text-muted"></i>
              <h5 className="mt-3">管理功能開發中</h5>
              <p className="text-muted">更多管理功能即將推出</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
