import { Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { LoadingState } from '../../components/States.jsx';
import { reportsApi } from '../../api/resources.js';
import { formatMoney } from '../../utils/format.js';
import { useAuth } from '../../context/AuthContext.jsx';

function Kpi({ label, value, hint, variant = 'success', onClick }) {
  return (
    <Card className={`mt-card-kpi h-100 ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
      <Card.Body>
        <div className="text-muted small text-uppercase">{label}</div>
        <div className={`display-6 text-${variant}`}>{value}</div>
        {hint && <div className="small text-muted">{hint}</div>}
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
          <Kpi label="My Sales (month)" value={formatMoney(data?.mySalesMonth.total)} hint={`${data?.mySalesMonth.count} approved`} />
        </Col>
        <Col sm={6} lg={4}>
          <Kpi label="My Pending" value={data?.myPending ?? 0} hint="Awaiting approval" variant="warning" onClick={() => navigate('/app/my-submissions')} />
        </Col>
        <Col sm={6} lg={4}>
          <Card className="mt-card-kpi h-100 cursor-pointer" onClick={() => navigate('/app/attendance')}>
            <Card.Body>
              <div className="text-muted small text-uppercase">Attendance Today</div>
              <div className="mt-2">
                {data?.attendanceToday ? (
                  <StatusBadge value={data.attendanceToday.status} />
                ) : (
                  <span className="text-muted">Not marked yet</span>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Card className="mt-3" body>
        <p className="text-muted mb-0">
          Your submissions are saved as <strong>pending</strong> and take effect only after an admin
          approves them. Track them under <strong>My Submissions</strong>.
        </p>
      </Card>
    </>
  );
}
