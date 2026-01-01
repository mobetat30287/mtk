import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Badge, Form, InputGroup } from 'react-bootstrap';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';
import pb from '../../../lib/pocketbase';

export default function ProjectsPage() {
  const { user } = useAuth();
  const { t, getLocalized } = useLanguage();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadProjects();
  }, [statusFilter]);

  const loadProjects = async () => {
    try {
      let filter = `user = "${user.id}"`;
      if (statusFilter) {
        filter += ` && status = "${statusFilter}"`;
      }

      const records = await pb.collection('projects').getFullList({
        filter,
        sort: '-created',
        expand: 'brand,platform,format',
      });
      setProjects(records);
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusColors = {
    draft: 'secondary',
    generating: 'warning',
    completed: 'success',
    archived: 'dark',
  };

  const statusLabels = {
    draft: '草稿',
    generating: '生成中',
    completed: '已完成',
    archived: '已封存',
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-folder me-2"></i>
          {t('nav.projects')}
        </h2>
        <Button as={Link} to="/app/create" variant="primary">
          <i className="bi bi-plus-lg me-2"></i>
          {t('dashboard.createNew')}
        </Button>
      </div>

      {/* 篩選列 */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <i className="bi bi-search"></i>
                </InputGroup.Text>
                <Form.Control
                  placeholder="搜尋專案..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">全部狀態</option>
                <option value="draft">草稿</option>
                <option value="generating">生成中</option>
                <option value="completed">已完成</option>
                <option value="archived">已封存</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* 專案列表 */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <Card.Body className="text-center py-5">
            <i className="bi bi-folder2 display-1 text-muted"></i>
            <h5 className="mt-3">尚無專案</h5>
            <p className="text-muted">開始建立您的第一個廣告專案吧！</p>
            <Button as={Link} to="/app/create" variant="primary">
              建立新專案
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-4">
          {filteredProjects.map((project) => (
            <Col md={6} lg={4} key={project.id}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <Badge bg={statusColors[project.status]}>{statusLabels[project.status]}</Badge>
                    <small className="text-muted">
                      {new Date(project.created).toLocaleDateString()}
                    </small>
                  </div>
                  <h5 className="mb-2">{project.name}</h5>
                  <p className="text-muted small mb-3">
                    {project.expand?.brand?.company_name && (
                      <span>
                        <i className="bi bi-building me-1"></i>
                        {project.expand.brand.company_name}
                      </span>
                    )}
                    {project.expand?.platform?.name && (
                      <span className="ms-2">
                        <i className="bi bi-display me-1"></i>
                        {project.expand.platform.name}
                      </span>
                    )}
                  </p>
                  <div className="d-flex gap-2">
                    <Button
                      as={Link}
                      to={`/app/projects/${project.id}`}
                      variant="outline-primary"
                      size="sm"
                      className="flex-grow-1"
                    >
                      查看詳情
                    </Button>
                    {project.status === 'draft' && (
                      <Button
                        as={Link}
                        to={`/app/create?project=${project.id}`}
                        variant="primary"
                        size="sm"
                      >
                        繼續編輯
                      </Button>
                    )}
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
