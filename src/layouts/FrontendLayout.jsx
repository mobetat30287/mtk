import { Outlet } from 'react-router-dom';
import Navbar from '../components/frontend/Navbar';
import Footer from '../components/frontend/Footer';

export default function FrontendLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
