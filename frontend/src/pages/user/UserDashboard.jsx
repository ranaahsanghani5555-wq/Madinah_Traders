import { Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Wallet, Hourglass, CalendarCheck } from 'lucide-react';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { LoadingState } from '../../components/States.jsx';
import CountUp from '../../components/CountUp.jsx';
import { reportsApi } from '../../api/resources.js';
import { formatMoney } from '../../utils/format.js';

const money = (v) => formatMoney(Math.round(v));
import { useAuth } from '../../context/AuthContext.jsx';

function Kpi({ label, value, hint, icon: Icon, tint = 'emerald', onClick, children }) {
  return (
    <Card className={`mt-kpi h-100 ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
      <Card.Body>
        <div className="d-flex align-items-start justify-content-between mb-2">
          <span className={`mt-kpi-icon mt-tint-${tint}`}>{Icon && <Icon size={20} />}</span>
        </div>
        <div className="mt-kpi-label">{label}</div>
        {children ? (
          <div className="mt-2">{children}</div>
        ) : (
          <div className="mt-kpi-value mt-1">{value}</div>
        )}
        {hint && <div className="mt-kpi-hint mt-1">{hint}</div>}
      </Card.Body>
    </Card>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ['dashboard', 'me'], queryFn: () => reportsApi.myDashboard() });

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader title="My Dashboard" subtitle={`Welcome, ${user?.name}`} />
      <Row className="g-3">
        <Col sm={6} lg={4}>
          <Kpi label="My Sales (month)" value={<CountUp value={data?.mySalesMonth.total} format={money} />} hint={`${data?.mySalesMonth.count} approved`} icon={Wallet} tint="emerald" />
        </Col>
        <Col sm={6} lg={4}>
          <Kpi label="My Pending" value={<CountUp value={data?.myPending ?? 0} />} hint="Awaiting approval" icon={Hourglass} tint="amber" onClick={() => navigate('/app/my-submissions')} />
        </Col>
        <Col sm={6} lg={4}>
          <Kpi label="Attendance Today" icon={CalendarCheck} tint="blue" onClick={() => navigate('/app/attendance')}>
            {data?.attendanceToday ? (
              <StatusBadge value={data.attendanceToday.status} />
            ) : (
              <span className="text-muted">Not marked yet</span>
            )}
          </Kpi>
        </Col>
      </Row>
      <Card className="mt-3" body>
        <p className="text-muted mb-0">
          Your submissions are saved as <strong className="text-success">pending</strong> and take effect only after an admin
          approves them. Track them under <strong style={{ color: 'var(--mt-text)' }}>My Submissions</strong>.
        </p>
      </Card>
    </>
  );
}
