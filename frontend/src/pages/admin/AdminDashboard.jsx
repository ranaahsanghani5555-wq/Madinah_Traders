import { Row, Col, Card, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import PageHeader from '../../components/PageHeader.jsx';
import { LoadingState } from '../../components/States.jsx';
import { reportsApi } from '../../api/resources.js';
import { formatMoney, formatDate } from '../../utils/format.js';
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

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ['dashboard', 'admin'], queryFn: () => reportsApi.adminDashboard() });

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle={`Welcome back, ${user?.name}`} />
      <Row className="g-3">
        <Col sm={6} lg={3}>
          <Kpi label="Sales Today" value={formatMoney(data?.salesToday.total)} hint={`${data?.salesToday.count} invoices`} />
        </Col>
        <Col sm={6} lg={3}>
          <Kpi label="Sales This Month" value={formatMoney(data?.salesMonth.total)} hint={`${data?.salesMonth.count} invoices`} variant="primary" />
        </Col>
        <Col sm={6} lg={3}>
          <Kpi label="Pending Approvals" value={data?.pendingApprovals ?? 0} hint="Click to review" variant="warning" onClick={() => navigate('/admin/approvals')} />
        </Col>
        <Col sm={6} lg={3}>
          <Kpi label="Low Stock Items" value={data?.lowStock ?? 0} hint="Click to view" variant="danger" onClick={() => navigate('/admin/stock')} />
        </Col>
        <Col sm={6} lg={3}>
          <Kpi label="Receivables" value={formatMoney(data?.receivables)} hint="Owed to us" variant="info" />
        </Col>
        <Col sm={6} lg={3}>
          <Kpi label="Payables" value={formatMoney(data?.payables)} hint="We owe" variant="secondary" />
        </Col>
      </Row>

      <Row className="g-3 mt-1">
        <Col lg={8}>
          <Card className="h-100">
            <Card.Body>
              <h6 className="text-muted">Revenue — last 7 days</h6>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={data?.revenueTrend || []}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f5132" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#0f5132" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(v) => formatMoney(v)} />
                  <Area type="monotone" dataKey="total" stroke="#0f5132" fill="url(#rev)" />
                </AreaChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="h-100">
            <Card.Body>
              <h6 className="text-muted">Recent Sales</h6>
              <Table size="sm" className="mb-0">
                <tbody>
                  {(data?.recentSales || []).map((s) => (
                    <tr key={s.invoiceNo}>
                      <td>
                        <div className="fw-semibold small">{s.invoiceNo}</div>
                        <div className="text-muted small">{s.customer}</div>
                      </td>
                      <td className="text-end">
                        <div>{formatMoney(s.total)}</div>
                        <div className="text-muted small">{formatDate(s.date)}</div>
                      </td>
                    </tr>
                  ))}
                  {!data?.recentSales?.length && (
                    <tr>
                      <td className="text-muted small">No recent sales</td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}
