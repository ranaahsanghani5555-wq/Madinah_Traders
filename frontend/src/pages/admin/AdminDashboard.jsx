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

export default function AdminDashboard() {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle={`Welcome back, ${user?.name}`} />
      <Row className="g-3">
        <Col sm={6} lg={3}>
          <Kpi label="Sales Today" value="—" hint="Live KPIs in Phase 7" />
        </Col>
        <Col sm={6} lg={3}>
          <Kpi label="Pending Approvals" value="—" hint="Queue in Phase 4" />
        </Col>
        <Col sm={6} lg={3}>
          <Kpi label="Low Stock Items" value="—" hint="Inventory in Phase 2" />
        </Col>
        <Col sm={6} lg={3}>
          <Kpi label="Receivables" value="—" hint="Ledger in Phase 3" />
        </Col>
      </Row>
      <Card className="mt-3" body>
        <p className="text-muted mb-0">
          Authentication & role-based access are live. Master data, transactions, approvals,
          attendance, reports and dashboards arrive in the following phases.
        </p>
      </Card>
    </>
  );
}
