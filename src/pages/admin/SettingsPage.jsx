import { Card, Form, Button } from 'react-bootstrap';

export default function SettingsPage() {
  return (
    <div>
      <h2 className="mb-4">
        <i className="bi bi-gear me-2"></i>
        系統設定
      </h2>

      <Card className="border-0 shadow-sm mb-4">
        <Card.Header className="bg-white border-0 pt-4 px-4">
          <h5 className="mb-0">
            <i className="bi bi-globe me-2"></i>
            網站設定
          </h5>
        </Card.Header>
        <Card.Body className="p-4">
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>網站名稱</Form.Label>
              <Form.Control type="text" defaultValue="My Website" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>網站描述</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                defaultValue="使用 Vite + React + PocketBase + Bootstrap 打造的現代化網站"
              />
            </Form.Group>
            <Button variant="primary">
              <i className="bi bi-check-lg me-2"></i>
              儲存設定
            </Button>
          </Form>
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white border-0 pt-4 px-4">
          <h5 className="mb-0">
            <i className="bi bi-envelope me-2"></i>
            郵件設定
          </h5>
        </Card.Header>
        <Card.Body className="p-4">
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>SMTP 伺服器</Form.Label>
              <Form.Control type="text" placeholder="smtp.example.com" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>SMTP 連接埠</Form.Label>
              <Form.Control type="number" placeholder="587" />
            </Form.Group>
            <Button variant="primary">
              <i className="bi bi-check-lg me-2"></i>
              儲存設定
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}
