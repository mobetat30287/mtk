import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-primary text-white py-5">
        <div className="container text-center py-5">
          <h1 className="display-4 fw-bold mb-4">
            歡迎來到我們的網站
          </h1>
          <p className="lead mb-4">
            使用 Vite + React + PocketBase + Bootstrap 打造的現代化網站
          </p>
          <Link to="/admin/login" className="btn btn-light btn-lg">
            <i className="bi bi-box-arrow-in-right me-2"></i>
            進入後台
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-5">
        <div className="container">
          <h2 className="text-center mb-5">網站特色</h2>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body text-center p-4">
                  <i className="bi bi-lightning-charge display-4 text-primary mb-3"></i>
                  <h5 className="card-title">快速開發</h5>
                  <p className="card-text text-muted">
                    使用 Vite 建構工具，享受極速的開發體驗
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body text-center p-4">
                  <i className="bi bi-database display-4 text-success mb-3"></i>
                  <h5 className="card-title">PocketBase 後端</h5>
                  <p className="card-text text-muted">
                    輕量級後端解決方案，內建使用者認證
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body text-center p-4">
                  <i className="bi bi-phone display-4 text-info mb-3"></i>
                  <h5 className="card-title">響應式設計</h5>
                  <p className="card-text text-muted">
                    Bootstrap 5 提供完美的響應式體驗
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
