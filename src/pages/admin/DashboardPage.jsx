import { Card, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      {/* 歡迎區塊 */}
      <Card className="mb-4 border-0 bg-primary text-white">
        <Card.Body className="p-4">
          <h2>
            <i className="bi bi-emoji-smile me-2"></i>
            歡迎回來，{user?.name || user?.email || '管理員'}！
          </h2>
          <p className="mb-0 opacity-75">
            這是您的管理後台儀表板，您可以在此管理網站內容。
          </p>
        </Card.Body>
      </Card>

      {/* 統計卡片 */}
      <Row className="g-4">
        <Col md={4}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center p-4">
              <i className="bi bi-people display-4 text-primary"></i>
              <h3 className="mt-3">會員數量</h3>
              <p className="display-6 fw-bold text-primary">128</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center p-4">
              <i className="bi bi-file-text display-4 text-success"></i>
              <h3 className="mt-3">文章數量</h3>
              <p className="display-6 fw-bold text-success">56</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center p-4">
              <i className="bi bi-eye display-4 text-info"></i>
              <h3 className="mt-3">今日訪客</h3>
              <p className="display-6 fw-bold text-info">342</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* 快速操作 */}
      <Card className="mt-4 border-0 shadow-sm">
        <Card.Header className="bg-white border-0 pt-4 px-4">
          <h4 className="mb-0">
            <i className="bi bi-lightning-charge me-2"></i>
            快速操作
          </h4>
        </Card.Header>
        <Card.Body className="p-4">
          <Row className="g-3">
            <Col md={4}>
              <button className="btn btn-outline-primary w-100 py-3">
                <i className="bi bi-person-plus me-2"></i>
                新增會員
              </button>
            </Col>
            <Col md={4}>
              <button className="btn btn-outline-success w-100 py-3">
                <i className="bi bi-file-earmark-plus me-2"></i>
                發布文章
              </button>
            </Col>
            <Col md={4}>
              <button className="btn btn-outline-info w-100 py-3">
                <i className="bi bi-bar-chart me-2"></i>
                查看報表
              </button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}
