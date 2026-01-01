import { Outlet } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';

export default function AdminLayout() {
  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {/* 左側選單 */}
      <AdminSidebar />

      {/* 右側內容區 */}
      <div className="flex-grow-1 d-flex flex-column bg-light">
        <AdminHeader />
        <main className="p-4 flex-grow-1">
          <Container fluid>
            <Outlet />
          </Container>
        </main>
      </div>
    </div>
  );
}
