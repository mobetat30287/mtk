import { createBrowserRouter } from 'react-router-dom';

// Layouts
import FrontendLayout from './layouts/FrontendLayout';
import AdminLayout from './layouts/AdminLayout';

// Common
import ProtectedRoute from './components/common/ProtectedRoute';

// Frontend Pages
import HomePage from './pages/frontend/HomePage';

// Admin Pages
import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import UsersPage from './pages/admin/UsersPage';
import SettingsPage from './pages/admin/SettingsPage';

const router = createBrowserRouter([
  // ========== 前台路由 ==========
  {
    path: '/',
    element: <FrontendLayout />,
    children: [
      { index: true, element: <HomePage /> },
    ],
  },

  // ========== 後台路由 ==========
  {
    path: '/admin/login',
    element: <LoginPage />,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },

  // ========== 404 ==========
  {
    path: '*',
    element: (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <h1 className="display-1 fw-bold text-muted">404</h1>
          <p className="lead">頁面不存在</p>
          <a href="/" className="btn btn-primary">返回首頁</a>
        </div>
      </div>
    ),
  },
]);

export default router;
