import { Outlet } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import AdminHeader from '../components/admin/AdminHeader';

export default function AdminLayout() {
  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {/* 左側選單 */}
      <Sidebar />

      {/* 右側內容區 */}
      <div className="flex-grow-1 d-flex flex-column">
        <AdminHeader />
        <main className="p-4 bg-light flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
