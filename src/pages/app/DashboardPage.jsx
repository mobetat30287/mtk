import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import pb from '../../lib/pocketbase';

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    projects: 0,
    brands: 0,
    textGenerated: 0,
    imagesGenerated: 0,
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // 載入專案數量
      const projectsResult = await pb.collection('projects').getList(1, 1, {
        filter: `user = "${user.id}"`,
      });

      // 載入品牌數量
      const brandsResult = await pb.collection('brand_profiles').getList(1, 1, {
        filter: `user = "${user.id}"`,
      });

      // 載入使用統計
      const usageResult = await pb.collection('usage_records').getFullList({
        filter: `user = "${user.id}"`,
      });

      const textCount = usageResult.filter((r) => r.type === 'text').length;
      const imageCount = usageResult.filter((r) => r.type === 'image').length;

      setStats({
        projects: projectsResult.totalItems,
        brands: brandsResult.totalItems,
        textGenerated: textCount,
        imagesGenerated: imageCount,
      });

      // 載入最近專案
      const recent = await pb.collection('projects').getList(1, 5, {
        filter: `user = "${user.id}"`,
        sort: '-created',
        expand: 'brand,platform',
      });
      setRecentProjects(recent.items);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: t('nav.projects'), value: stats.projects, icon: 'bi-folder', color: 'primary' },
    { label: t('nav.brands'), value: stats.brands, icon: 'bi-building', color: 'success' },
    { label: t('dashboard.textGenerated'), value: stats.textGenerated, icon: 'bi-file-text', color: 'info' },
    { label: t('dashboard.imagesGenerated'), value: stats.imagesGenerated, icon: 'bi-image', color: 'warning' },
  ];

  const quickActions = [
    { label: '建立廣告文案', icon: 'bi-pencil', path: '/app/create', color: 'primary' },
    { label: '新增品牌', icon: 'bi-plus-circle', path: '/app/brands/new', color: 'success' },
    { label: '查看專案', icon: 'bi-folder2-open', path: '/app/projects', color: 'info' },
  ];

  return (
    <div>
      {/* 歡迎區域 */}
      <div className="mb-4">
        <h2>
          {t('dashboard.welcome')}，{user?.name || user?.email} !
        </h2>
        <p className="text-muted">開始使用 AI 創建您的廣告素材吧</p>
      </div>

      {/* 統計卡片 */}
      <Row className="g-4 mb-4">
        {statCards.map((stat, index) => (
          <Col xs={6} lg={3} key={index}>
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

      <Row className="g-4">
        {/* 快速操作 */}
        <Col lg={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-transparent border-0 pt-4 px-4">
              <h5 className="mb-0">{t('dashboard.quickActions')}</h5>
            </Card.Header>
            <Card.Body className="px-4 pb-4">
              <div className="d-grid gap-2">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    as={Link}
                    to={action.path}
                    variant={`outline-${action.color}`}
                    className="d-flex align-items-center justify-content-start"
                  >
                    <i className={`bi ${action.icon} me-2`}></i>
                    {action.label}
                  </Button>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* 最近專案 */}
        <Col lg={8}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-transparent border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
              <h5 className="mb-0">{t('dashboard.recentProjects')}</h5>
              <Link to="/app/projects" className="small text-primary">
                {t('dashboard.viewAll')} <i className="bi bi-arrow-right"></i>
              </Link>
            </Card.Header>
            <Card.Body className="px-4 pb-4">
              {loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : recentProjects.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-folder2 display-4"></i>
                  <p className="mt-3">還沒有任何專案</p>
                  <Button as={Link} to="/app/create" variant="primary">
                    建立第一個廣告
                  </Button>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {recentProjects.map((project) => (
                    <Link
                      key={project.id}
                      to={`/app/projects/${project.id}`}
                      className="list-group-item list-group-item-action d-flex justify-content-between align-items-center px-0"
                    >
                      <div>
                        <div className="fw-medium">{project.name}</div>
                        <small className="text-muted">
                          {project.expand?.platform?.name} ·{' '}
                          {new Date(project.created).toLocaleDateString()}
                        </small>
                      </div>
                      <span
                        className={`badge bg-${
                          project.status === 'completed'
                            ? 'success'
                            : project.status === 'generating'
                            ? 'warning'
                            : 'secondary'
                        }`}
                      >
                        {project.status === 'completed'
                          ? '已完成'
                          : project.status === 'generating'
                          ? '生成中'
                          : '草稿'}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
