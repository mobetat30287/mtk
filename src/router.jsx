import { createBrowserRouter } from 'react-router-dom';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AppLayout from './layouts/AppLayout';
import AdminLayout from './layouts/AdminLayout';

// Guards
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import PricingPage from './pages/public/PricingPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// App Pages
import DashboardPage from './pages/app/DashboardPage';
import ProjectsPage from './pages/app/projects/ProjectsPage';
import BrandsPage from './pages/app/brands/BrandsPage';
import BrandFormPage from './pages/app/brands/BrandFormPage';
import CreateFlowPage from './pages/app/create/CreateFlowPage';
import SettingsPage from './pages/app/settings/SettingsPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

const router = createBrowserRouter([
  // ========== 公開路由 ==========
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
    ],
  },

  // ========== 應用程式路由 (需登入) ==========
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'create', element: <CreateFlowPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'brands', element: <BrandsPage /> },
      { path: 'brands/new', element: <BrandFormPage /> },
      { path: 'brands/:id/edit', element: <BrandFormPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },

  // ========== 管理後台路由 ==========
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [{ index: true, element: <AdminDashboardPage /> }],
  },

  // ========== 404 ==========
  {
    path: '*',
    element: (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <h1 className="display-1 fw-bold text-muted">404</h1>
          <p className="lead">頁面不存在</p>
          <a href="/" className="btn btn-primary">
            返回首頁
          </a>
        </div>
      </div>
    ),
  },
]);

export default router;
