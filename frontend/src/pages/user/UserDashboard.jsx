import { Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ClipboardList, ShoppingCart, CalendarCheck, Package } from 'lucide-react';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { LoadingState } from '../../components/States.jsx';
import CountUp from '../../components/CountUp.jsx';
import { reportsApi } from '../../api/resources.js';
import { formatMoney } from '../../utils/format.js';
import { useAuth } from '../../context/AuthContext.jsx';

const money = (v) => formatMoney(Math.round(v));

// One cell of the connected stat strip (mirrors the admin dashboard).
function Stat({ label, value, hint, tone, hintTone, onClick }) {
  return (
    <div
      className={`mt-stat ${onClick ? 'mt-stat-link' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
    >
      <div className="mt-stat-label">{label}</div>
      <div className={`mt-stat-value ${tone ? `mt-text-${tone}` : ''}`}>{value}</div>
      {hint && (
        <div className={`mt-stat-hint ${hintTone ? `mt-text-${hintTone}` : ''}`}>
          {hint}
          {onClick && <ArrowRight size={13} className="mt-stat-arrow" />}
        </div>
      )}
    </div>
  );
}

const QUICK = [
  { label: 'New Sale', to: '/app/sales/new', icon: ShoppingCart },
  { label: 'New Order', to: '/app/orders/new', icon: ClipboardList },
  { label: 'Browse Products', to: '/app/products', icon: Package },
  { label: 'Mark Attendance', to: '/app/attendance', icon: CalendarCheck },
];

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ['dashboard', 'me'], queryFn: () => reportsApi.myDashboard() });

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader hero title="My Dashboard" subtitle={`Welcome, ${user?.name}`} />

      <div className="mt-stat-strip" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <Stat label="My Sales (month)" value={<CountUp value={data?.mySalesMonth?.total} format={money} />} hint={`${data?.mySalesMonth?.count || 0} approved`} />
        <Stat
          label="My Pending"
          value={<CountUp value={data?.myPending ?? 0} />}
          tone={data?.myPending ? 'amber' : undefined}
          hint="Awaiting approval"
          hintTone={data?.myPending ? 'amber' : undefined}
          onClick={() => navigate('/app/my-submissions')}
        />
        <Stat
          label="Attendance Today"
          value={data?.attendanceToday ? <StatusBadge value={data.attendanceToday.status} /> : <span className="text-muted fs-6 fw-normal">Not marked</span>}
          hint="Check in / out"
          onClick={() => navigate('/app/attendance')}
        />
      </div>

      <Row className="g-3 mt-1">
        <Col lg={7}>
          <Card className="h-100">
            <div className="mt-card-head">
              <p className="mt-card-title">Quick actions</p>
            </div>
            <div className="mt-card-pad">
              <Row className="g-2">
                {QUICK.map(({ label, to, icon: Icon }) => (
                  <Col xs={6} key={to}>
                    <button
                      type="button"
                      className="mt-recent-row mt-stat-link w-100 text-start rounded px-2"
                      onClick={() => navigate(to)}
                    >
                      <span className="mt-notif-chip mt-tint-emerald"><Icon size={16} /></span>
                      <span className="fw-semibold small flex-grow-1">{label}</span>
                      <ArrowRight size={14} className="text-muted" />
                    </button>
                  </Col>
                ))}
              </Row>
            </div>
          </Card>
        </Col>
        <Col lg={5}>
          <Card className="h-100">
            <div className="mt-card-head">
              <p className="mt-card-title">How approvals work</p>
            </div>
            <div className="mt-card-pad">
              <p className="text-muted small mb-0">
                Your submissions are saved as <strong className="mt-text-amber">pending</strong> and take effect only after an
                admin approves them. Track their status — including any rejection reasons — under{' '}
                <button type="button" className="mt-linkbtn" onClick={() => navigate('/app/my-submissions')}>My Submissions</button>.
              </p>
            </div>
          </Card>
        </Col>
      </Row>
    </>
  );
}
