import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Navbar, Container, Dropdown, Offcanvas, Button } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';
import NotificationBell from '../components/NotificationBell.jsx';

function NavList({ nav, onNavigate }) {
  return (
    <nav className="nav flex-column px-2 pb-4">
      {nav.map((group) => (
        <div key={group.section}>
          <div className="nav-section">{group.section}</div>
          {group.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="nav-link d-flex align-items-center gap-2"
              onClick={onNavigate}
            >
              <span style={{ width: 20 }}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

export default function DashboardLayout({ nav, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMobile, setShowMobile] = useState(false);

  const doLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const SidebarContent = (
    <>
      <div className="p-3 border-bottom border-secondary">
        <div className="mt-brand text-white">Madina Traders</div>
        <small className="text-secondary">{title}</small>
      </div>
      <NavList nav={nav} onNavigate={() => setShowMobile(false)} />
    </>
  );

  return (
    <div className="d-flex">
      {/* Desktop sidebar */}
      <aside
        className="mt-sidebar d-none d-lg-block"
        style={{ width: 250, position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}
      >
        {SidebarContent}
      </aside>

      {/* Mobile offcanvas sidebar */}
      <Offcanvas show={showMobile} onHide={() => setShowMobile(false)} className="mt-sidebar" style={{ width: 250 }}>
        {SidebarContent}
      </Offcanvas>

      <div className="flex-grow-1 d-flex flex-column" style={{ minWidth: 0 }}>
        <Navbar bg="white" className="border-bottom px-3 sticky-top">
          <Button
            variant="outline-secondary"
            size="sm"
            className="d-lg-none me-2"
            onClick={() => setShowMobile(true)}
          >
            ☰
          </Button>
          <Navbar.Brand className="d-lg-none mt-brand">Madina Traders</Navbar.Brand>
          <div className="ms-auto d-flex align-items-center gap-2">
            <NotificationBell />
            <Dropdown align="end">
              <Dropdown.Toggle variant="light" size="sm" id="user-menu">
                <span className="me-1">👤</span>
                {user?.name}{' '}
                <span className="badge bg-success text-uppercase ms-1">{user?.role}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.ItemText className="small text-muted">{user?.email}</Dropdown.ItemText>
                <Dropdown.Divider />
                <Dropdown.Item onClick={doLogout}>Log out</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Navbar>

        <main className="flex-grow-1 p-3 p-md-4">
          <Container fluid className="px-0">
            <Outlet />
          </Container>
        </main>
      </div>
    </div>
  );
}
