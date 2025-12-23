import { Card, Table } from 'react-bootstrap';

export default function UsersPage() {
  const mockUsers = [
    { id: 1, name: '王小明', email: 'wang@example.com', status: '啟用' },
    { id: 2, name: '李小華', email: 'lee@example.com', status: '啟用' },
    { id: 3, name: '張小美', email: 'zhang@example.com', status: '停用' },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-people me-2"></i>
          會員管理
        </h2>
        <button className="btn btn-primary">
          <i className="bi bi-person-plus me-2"></i>
          新增會員
        </button>
      </div>

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-0">
          <Table responsive hover className="mb-0">
            <thead className="bg-light">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="py-3">姓名</th>
                <th className="py-3">電子郵件</th>
                <th className="py-3">狀態</th>
                <th className="py-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {mockUsers.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-3">{user.id}</td>
                  <td className="py-3">{user.name}</td>
                  <td className="py-3">{user.email}</td>
                  <td className="py-3">
                    <span
                      className={`badge ${
                        user.status === '啟用' ? 'bg-success' : 'bg-secondary'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <button className="btn btn-sm btn-outline-primary me-2">
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button className="btn btn-sm btn-outline-danger">
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
}
