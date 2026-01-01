import { Outlet } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import AppSidebar from '../components/layout/AppSidebar';
import AppHeader from '../components/layout/AppHeader';

export default function AppLayout() {
  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      <AppSidebar />
      <div className="flex-grow-1 d-flex flex-column bg-light">
        <AppHeader />
        <main className="flex-grow-1 p-4">
          <Container fluid>
            <Outlet />
          </Container>
        </main>
      </div>
    </div>
  );
}
