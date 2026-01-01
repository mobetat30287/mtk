import { useAuth } from '../../contexts/AuthContext';

export default function AdminHeader() {
  const { user } = useAuth();

  return (
    <header className="bg-white border-bottom px-4 py-3 d-flex justify-content-between align-items-center">
      <h5 className="m-0 text-muted">
        <i className="bi bi-house-door me-2"></i>
        舒活按摩 後台管理系統
      </h5>
      <div className="d-flex align-items-center">
        <span className="text-muted me-2">
          <i className="bi bi-person-circle me-1"></i>
          {user?.name || user?.email || '管理員'}
        </span>
      </div>
    </header>
  );
}
