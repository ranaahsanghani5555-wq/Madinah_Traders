import { Row, Col, Card } from 'react-bootstrap';
import PageHeader from '../../components/PageHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

function Kpi({ label, value, hint }) {
  return (
    <Card className="mt-card-kpi h-100">
      <Card.Body>
        <div className="text-muted small text-uppercase">{label}</div>
        <div className="display-6">{value}</div>
        {hint && <div className="small text-muted">{hint}</div>}
      </Card.Body>
    </Card>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="My Dashboard" subtitle={`Welcome, ${user?.name}`} />
      <Row className="g-3">
        <Col sm={6} lg={4}>
          <Kpi label="My Sales" value="—" hint="Phase 7" />
        </Col>
        <Col sm={6} lg={4}>
          <Kpi label="My Pending" value="—" hint="Phase 4" />
        </Col>
        <Col sm={6} lg={4}>
          <Kpi label="Attendance" value="—" hint="Phase 5" />
        </Col>
      </Row>
      <Card className="mt-3" body>
        <p className="text-muted mb-0">
          Your submissions will be saved as <strong>pending</strong> and take effect only after an
          admin approves them.
        </p>
      </Card>
    </>
  );
}
