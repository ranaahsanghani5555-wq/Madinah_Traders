import { Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ArrowRight, Plus, CalendarDays, LineChart, Receipt, ClipboardList, AlertTriangle } from 'lucide-react';
import PageHeader from '../../components/PageHeader.jsx';
import { LoadingState } from '../../components/States.jsx';
import CountUp from '../../components/CountUp.jsx';
import { reportsApi, approvalsApi, stockApi } from '../../api/resources.js';
import { formatMoney, formatDate } from '../../utils/format.js';
import { chartColors } from '../../utils/chartTheme.js';
import { useAuth } from '../../context/AuthContext.jsx';

const money = (v) => formatMoney(Math.round(v));

const initials = (name) =>
  (name || '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

// One cell of the connected stat strip. `tone` colors the value only when it
// carries meaning (e.g. pending/low-stock alerts). `onClick` makes it a target.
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

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const chart = chartColors();
  const { data, isLoading } = useQuery({ queryKey: ['dashboard', 'admin'], queryFn: () => reportsApi.adminDashboard() });
  const { data: approvals } = useQuery({ queryKey: ['dash', 'approvals'], queryFn: () => approvalsApi.queue({ limit: 5 }) });
  const { data: lowStock } = useQuery({ queryKey: ['dash', 'low-stock'], queryFn: () => stockApi.list({ low: 'true', limit: 5 }) });

  if (isLoading) return <LoadingState />;

  const trend = data?.revenueTrend || [];
  const weekTotal = trend.reduce((sum, d) => sum + (d.total || 0), 0);
  const today = formatDate(new Date());

  return (
    <>
      <PageHeader
        hero
        title="Admin Dashboard"
        subtitle={`Welcome back, ${user?.name}`}
        actions={
          <>
            <span className="mt-date-chip">
              <CalendarDays size={15} />
              {today}
            </span>
            <button className="btn btn-success d-inline-flex align-items-center gap-1" onClick={() => navigate('/admin/sales')}>
              <Plus size={16} /> New Sale
            </button>
          </>
        }
      />
      <div className="mt-stat-strip">
        <Stat label="Sales Today" value={<CountUp value={data?.salesToday.total} format={money} />} hint={`${data?.salesToday.count} invoices`} />
        <Stat label="Sales This Month" value={<CountUp value={data?.salesMonth.total} format={money} />} hint={`${data?.salesMonth.count} invoices`} />
        <Stat
          label="Pending Approvals"
          value={<CountUp value={data?.pendingApprovals ?? 0} />}
          tone={data?.pendingApprovals ? 'amber' : undefined}
          hint="Review"
          hintTone={data?.pendingApprovals ? 'amber' : undefined}
          onClick={() => navigate('/admin/approvals')}
        />
        <Stat
          label="Low Stock Items"
          value={<CountUp value={data?.lowStock ?? 0} />}
          tone={data?.lowStock ? 'red' : undefined}
          hint="View stock"
          hintTone={data?.lowStock ? 'red' : undefined}
          onClick={() => navigate('/admin/stock')}
        />
        <Stat label="Receivables" value={<CountUp value={data?.receivables} format={money} />} hint="Owed to us" hintTone="emerald" />
        <Stat label="Payables" value={<CountUp value={data?.payables} format={money} />} hint="We owe" />
      </div>

      <Row className="g-3 mt-1">
        <Col lg={8}>
          <Card className="h-100">
            <div className="mt-card-head">
              <div>
                <p className="mt-card-title">Revenue</p>
                <div className="mt-card-figure">{formatMoney(weekTotal)}</div>
              </div>
              <span className="mt-range-chip">Last 7 days</span>
            </div>
            <div className="mt-card-pad">
              {weekTotal > 0 ? (
                <ResponsiveContainer width="100%" height={236}>
                  <AreaChart data={trend} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chart.accent} stopOpacity={0.28} />
                        <stop offset="60%" stopColor={chart.accent} stopOpacity={0.08} />
                        <stop offset="100%" stopColor={chart.accent} stopOpacity={0} />
                      </linearGradient>
                      <filter id="revGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="3" stdDeviation="5" floodColor={chart.accent} floodOpacity="0.35" />
                      </filter>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chart.grid} />
                    <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={12} stroke={chart.axis} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} stroke={chart.axis} tickLine={false} axisLine={false} width={48} />
                    <Tooltip formatter={(v) => formatMoney(v)} contentStyle={chart.tooltip} cursor={{ stroke: chart.accent, strokeOpacity: 0.3 }} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke={chart.accent}
                      strokeWidth={2.5}
                      fill="url(#rev)"
                      style={{ filter: 'url(#revGlow)' }}
                      dot={{ r: 0 }}
                      activeDot={{ r: 5, strokeWidth: 2, stroke: chart.tooltip.background, fill: chart.accent }}
                      animationDuration={900}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="mt-empty">
                  <span className="mt-empty-icon"><LineChart size={20} /></span>
                  <span className="mt-empty-title">No revenue in the last 7 days</span>
                  <span className="mt-empty-sub">Approved sales will appear here as they come in.</span>
                </div>
              )}
            </div>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="h-100">
            <div className="mt-card-head">
              <p className="mt-card-title">Recent Sales</p>
            </div>
            <div className="mt-card-pad">
              {data?.recentSales?.length ? (
                data.recentSales.map((s) => (
                  <div key={s.invoiceNo} className="mt-recent-row">
                    <span className="mt-avatar">{initials(s.customer)}</span>
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-semibold small text-truncate">{s.customer || 'Walk-in'}</div>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                        {s.invoiceNo} · {formatDate(s.date)}
                      </div>
                    </div>
                    <div className="fw-semibold small">{formatMoney(s.total)}</div>
                  </div>
                ))
              ) : (
                <div className="mt-empty">
                  <span className="mt-empty-icon"><Receipt size={20} /></span>
                  <span className="mt-empty-title">No recent sales</span>
                  <span className="mt-empty-sub">New sales show up here instantly.</span>
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      <Row className="g-3 mt-1">
        <Col lg={6}>
          <Card className="h-100">
            <div className="mt-card-head">
              <p className="mt-card-title d-inline-flex align-items-center gap-2">
                <ClipboardList size={16} className="text-muted" /> Pending Approvals
              </p>
              <button className="mt-linkbtn" onClick={() => navigate('/admin/approvals')}>
                Review all <ArrowRight size={13} />
              </button>
            </div>
            <div className="mt-card-pad">
              {approvals?.data?.length ? (
                approvals.data.map((d) => (
                  <div
                    key={`${d._model}-${d._id}`}
                    className="mt-recent-row mt-stat-link px-1 rounded"
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate('/admin/approvals')}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && navigate('/admin/approvals')}
                  >
                    <span className="mt-pill mt-pill-secondary" style={{ fontSize: '0.66rem' }}>{d._model}</span>
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-semibold small text-truncate">{d.invoiceNo || d.docNo || d._id.slice(-6)}</div>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                        by {d.submittedBy?.name || '—'}
                      </div>
                    </div>
                    <div className="fw-semibold small">{formatMoney(d.grandTotal ?? d.total ?? d.amount ?? 0)}</div>
                  </div>
                ))
              ) : (
                <div className="mt-empty">
                  <span className="mt-empty-icon"><ClipboardList size={20} /></span>
                  <span className="mt-empty-title">Nothing awaiting approval</span>
                  <span className="mt-empty-sub">Employee submissions land here for review.</span>
                </div>
              )}
            </div>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="h-100">
            <div className="mt-card-head">
              <p className="mt-card-title d-inline-flex align-items-center gap-2">
                <AlertTriangle size={16} className="text-muted" /> Low Stock
              </p>
              <button className="mt-linkbtn" onClick={() => navigate('/admin/stock')}>
                View stock <ArrowRight size={13} />
              </button>
            </div>
            <div className="mt-card-pad">
              {lowStock?.data?.length ? (
                lowStock.data.map((p) => (
                  <div
                    key={p._id}
                    className="mt-recent-row mt-stat-link px-1 rounded"
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate('/admin/stock')}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && navigate('/admin/stock')}
                  >
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-semibold small text-truncate">{p.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>{p.sku}</div>
                    </div>
                    <span className={`mt-pill ${p.currentStock === 0 ? 'mt-pill-danger' : 'mt-pill-warning'}`} style={{ fontSize: '0.7rem' }}>
                      {p.currentStock} / {p.lowStockThreshold} {p.unit}
                    </span>
                  </div>
                ))
              ) : (
                <div className="mt-empty">
                  <span className="mt-empty-icon"><AlertTriangle size={20} /></span>
                  <span className="mt-empty-title">Stock levels healthy</span>
                  <span className="mt-empty-sub">Items below their threshold show up here.</span>
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </>
  );
}
