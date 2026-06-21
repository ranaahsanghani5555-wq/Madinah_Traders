import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Navbar, Dropdown, Offcanvas, Button } from 'react-bootstrap';
import { ChevronDown, ChevronRight, Search, Menu, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import NotificationBell from '../components/NotificationBell.jsx';
import CommandPalette from '../components/CommandPalette.jsx';
import { getTheme, toggleTheme } from '../utils/theme.js';

const NAV_OPEN_KEY = 'mt-nav-open';

const initials = (name) =>
  (name || '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

function matchItem(nav, pathname) {
  let best = null;
  let bestLen = -1;
  for (const g of nav) {
    for (const it of g.items) {
      if ((pathname === it.to || pathname.startsWith(it.to + '/')) && it.to.length > bestLen) {
        best = { section: g.section, label: it.label };
        bestLen = it.to.length;
      }
    }
  }
  return best;
}

function readOpen() {
  try {
    const v = JSON.parse(localStorage.getItem(NAV_OPEN_KEY) || 'null');
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
}

function NavList({ nav, pathname, onNavigate }) {
  const activeSection = matchItem(nav, pathname)?.section;
  const [open, setOpen] = useState(() => {
    const stored = readOpen();
    if (stored) return stored;
    const init = {};
    nav.forEach((g) => {
      init[g.section] = g.section === activeSection || g.section === 'Overview';
    });
    return init;
  });

  // Always reveal the section that contains the current route.
  useEffect(() => {
    if (activeSection) setOpen((o) => (o[activeSection] ? o : { ...o, [activeSection]: true }));
  }, [activeSection]);

  const toggle = (section) =>
    setOpen((o) => {
      const next = { ...o, [section]: !o[section] };
      try {
        localStorage.setItem(NAV_OPEN_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });

  return (
    <nav className="mt-nav px-2 pb-4">
      {nav.map((group) => {
        const isOpen = !!open[group.section];
        return (
          <div className="mt-nav-group" key={group.section}>
            <button
              type="button"
              className="mt-nav-section"
              aria-expanded={isOpen}
              onClick={() => toggle(group.section)}
            >
              <span>{group.section}</span>
              <ChevronDown size={14} className={`mt-nav-caret ${isOpen ? 'open' : ''}`} />
            </button>
            {isOpen && (
              <div className="mt-nav-items">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end
                      className="nav-link d-flex align-items-center gap-2"
                      onClick={onNavigate}
                    >
                      {Icon && <Icon size={18} strokeWidth={2} />}
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default function DashboardLayout({ nav, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [showMobile, setShowMobile] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [theme, setTheme] = useState(getTheme);

  // Global ⌘/Ctrl+K to toggle the command palette.
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((c) => !c);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const crumb = matchItem(nav, pathname);

  const doLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const SidebarContent = (
    <div className="d-flex flex-column h-100">
      <div className="mt-sidebar-head d-flex align-items-center gap-2">
        <div className="mt-auth-logo" style={{ width: 36, height: 36, fontSize: '1rem', margin: 0 }}>
          🕌
        </div>
        <div>
          <div className="mt-brand">Madina Traders</div>
          <small className="text-muted" style={{ fontSize: '0.72rem' }}>{title}</small>
        </div>
      </div>
      <div className="flex-grow-1 overflow-auto">
        <NavList nav={nav} pathname={pathname} onNavigate={() => setShowMobile(false)} />
      </div>
      <div className="mt-sidebar-foot">
        <span className="mt-avatar">{initials(user?.name)}</span>
        <div className="flex-grow-1 min-w-0">
          <div className="fw-semibold small text-truncate">{user?.name}</div>
          <div className="text-muted text-truncate" style={{ fontSize: '0.72rem' }}>{user?.email}</div>
        </div>
        <button type="button" className="mt-icon-btn" onClick={doLogout} aria-label="Log out" title="Log out">
          <LogOut size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="d-flex">
      {/* Desktop sidebar */}
      <aside
        className="mt-sidebar d-none d-lg-block"
        style={{ width: 250, position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}
      >
        {SidebarContent}
      </aside>

      {/* Mobile offcanvas sidebar */}
      <Offcanvas show={showMobile} onHide={() => setShowMobile(false)} className="mt-sidebar" style={{ width: 260 }}>
        {SidebarContent}
      </Offcanvas>

      <div className="flex-grow-1 d-flex flex-column" style={{ minWidth: 0 }}>
        <Navbar className="mt-topbar px-3 sticky-top">
          <Button
            variant="outline-secondary"
            size="sm"
            className="d-lg-none me-2"
            onClick={() => setShowMobile(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </Button>

          {crumb && (
            <div className="mt-breadcrumb d-none d-md-flex align-items-center gap-1">
              <span className="text-muted">{crumb.section}</span>
              <ChevronRight size={14} className="text-muted" />
              <span className="fw-semibold">{crumb.label}</span>
            </div>
          )}

          <button type="button" className="mt-kbar-btn d-none d-sm-flex ms-3" onClick={() => setCmdOpen(true)}>
            <Search size={15} />
            <span>Search…</span>
            <kbd>⌘K</kbd>
          </button>

          <div className="ms-auto d-flex align-items-center gap-2">
            <Button
              variant="outline-secondary"
              size="sm"
              className="d-sm-none"
              onClick={() => setCmdOpen(true)}
              aria-label="Search"
            >
              <Search size={16} />
            </Button>
            <button
              type="button"
              className="mt-icon-btn mt-theme-btn"
              onClick={() => setTheme(toggleTheme())}
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <NotificationBell />
            <Dropdown align="end">
              <Dropdown.Toggle as="button" className="mt-usermenu" id="user-menu">
                <span className="mt-avatar mt-avatar-sm">{initials(user?.name)}</span>
                <span className="d-none d-sm-flex flex-column align-items-start lh-1">
                  <span className="fw-semibold small">{user?.name}</span>
                  <span className="text-muted text-uppercase" style={{ fontSize: '0.62rem', letterSpacing: '0.04em' }}>{user?.role}</span>
                </span>
                <ChevronDown size={14} className="text-muted d-none d-sm-inline" />
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <div className="px-3 py-2">
                  <div className="fw-semibold small">{user?.name}</div>
                  <div className="text-muted" style={{ fontSize: '0.76rem' }}>{user?.email}</div>
                </div>
                <Dropdown.Divider />
                <Dropdown.Item onClick={doLogout} className="d-flex align-items-center gap-2">
                  <LogOut size={15} /> Log out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Navbar>

        <main className="flex-grow-1 p-3 p-md-4">
          <div className="mt-content">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette nav={nav} open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
