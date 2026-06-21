import { useState } from 'react';
import { Card, Form, Row, Col, Button, Nav } from 'react-bootstrap';
import { Download } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import { LoadingState } from '../../components/States.jsx';
import { reportsApi } from '../../api/resources.js';
import { formatMoney } from '../../utils/format.js';
import { chartColors } from '../../utils/chartTheme.js';

const TABS = [
  { key: 'sales', label: 'Sales', dated: true, csv: true },
  { key: 'purchases', label: 'Purchases', dated: true, csv: true },
  { key: 'inventory', label: 'Inventory', dated: false, csv: true },
  { key: 'profit', label: 'Profit & Loss', dated: true, csv: false },
  { key: 'receivables', label: 'Receivables', dated: false, csv: true },
  { key: 'payables', label: 'Payables', dated: false, csv: true },
  { key: 'expenses', label: 'Expenses', dated: true, csv: true },
  { key: 'attendance', label: 'Attendance', dated: true, csv: true },
];

const COLUMNS = {
  sales: [
    { key: 'invoiceNo', header: 'Invoice' },
    { key: 'date', header: 'Date' },
    { key: 'customer', header: 'Customer' },
    { key: 'grandTotal', header: 'Total', render: (r) => formatMoney(r.grandTotal) },
    { key: 'paid', header: 'Paid', render: (r) => formatMoney(r.paid) },
    { key: 'due', header: 'Due', render: (r) => formatMoney(r.due) },
  ],
  purchases: [
    { key: 'purchaseNo', header: 'Purchase' },
    { key: 'date', header: 'Date' },
    { key: 'supplier', header: 'Supplier' },
    { key: 'grandTotal', header: 'Total', render: (r) => formatMoney(r.grandTotal) },
    { key: 'due', header: 'Due', render: (r) => formatMoney(r.due) },
  ],
  inventory: [
    { key: 'name', header: 'Product' },
    { key: 'sku', header: 'SKU' },
    { key: 'currentStock', header: 'Stock' },
    { key: 'stockValue', header: 'Value', render: (r) => formatMoney(r.stockValue) },
    { key: 'lowStock', header: 'Low?', render: (r) => (r.lowStock ? '⚠️' : '') },
  ],
  receivables: [
    { key: 'name', header: 'Customer' },
    { key: 'phone', header: 'Phone' },
    { key: 'receivable', header: 'Receivable', render: (r) => formatMoney(r.receivable) },
  ],
  payables: [
    { key: 'name', header: 'Supplier' },
    { key: 'phone', header: 'Phone' },
    { key: 'payable', header: 'Payable', render: (r) => formatMoney(r.payable) },
  ],
  expenses: [
    { key: 'expenseNo', header: 'Expense' },
    { key: 'date', header: 'Date' },
    { key: 'category', header: 'Category' },
    { key: 'amount', header: 'Amount', render: (r) => formatMoney(r.amount) },
  ],
  attendance: [
    { key: 'employee', header: 'Employee' },
    { key: 'date', header: 'Date' },
    { key: 'status', header: 'Status' },
    { key: 'workedHours', header: 'Hours' },
  ],
};

export default function Reports() {
  const [tab, setTab] = useState('sales');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const meta = TABS.find((t) => t.key === tab);
  const chart = chartColors();

  const params = meta.dated ? { from: from || undefined, to: to || undefined } : {};
  const { data, isLoading } = useQuery({
    queryKey: ['report', tab, params],
    queryFn: () => reportsApi.get(tab, params),
  });

  return (
    <>
      <PageHeader title="Reports" subtitle="Business analytics & exports" />

      <Nav variant="pills" className="mb-3 flex-wrap gap-1">
        {TABS.map((t) => (
          <Nav.Item key={t.key}>
            <Nav.Link active={tab === t.key} onClick={() => setTab(t.key)}>
              {t.label}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>

      <Card className="mb-3">
        <Card.Body>
          <Row className="g-2 align-items-end">
            {meta.dated && (
              <>
                <Col xs={6} md={3}>
                  <Form.Label className="small">From</Form.Label>
                  <Form.Control type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                </Col>
                <Col xs={6} md={3}>
                  <Form.Label className="small">To</Form.Label>
                  <Form.Control type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                </Col>
              </>
            )}
            {meta.csv && (
              <Col xs={12} md={3}>
                <Button variant="outline-success" className="d-inline-flex align-items-center gap-1" onClick={() => reportsApi.downloadCSV(tab, params)}>
                  <Download size={15} /> Export CSV
                </Button>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>

      {isLoading ? (
        <LoadingState />
      ) : tab === 'profit' ? (
        <ProfitView data={data} />
      ) : (
        <>
          <SummaryBar data={data} />
          {tab === 'expenses' && data?.byCategory && (
            <Card className="mb-3">
              <Card.Body>
                <h6 className="fw-semibold mb-3">Expenses by category</h6>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={Object.entries(data.byCategory).map(([category, amount]) => ({ category, amount }))}>
                    <defs>
                      <linearGradient id="barExp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0d9b6c" />
                        <stop offset="100%" stopColor="#047857" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chart.grid} />
                    <XAxis dataKey="category" fontSize={12} stroke={chart.axis} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} stroke={chart.axis} tickLine={false} axisLine={false} width={48} />
                    <Tooltip
                      formatter={(v) => formatMoney(v)}
                      cursor={{ fill: 'rgba(4,120,87,0.06)' }}
                      contentStyle={chart.tooltip}
                    />
                    <Bar dataKey="amount" fill="url(#barExp)" radius={[6, 6, 0, 0]} maxBarSize={48} />
                  </BarChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          )}
          <DataTable columns={COLUMNS[tab]} rows={data?.rows || []} meta={null} onPage={() => {}} rowKey={rowKeyFor(tab)} emptyMessage="No data for this range." />
        </>
      )}
    </>
  );
}

function rowKeyFor(tab) {
  return { sales: 'invoiceNo', purchases: 'purchaseNo', expenses: 'expenseNo', inventory: 'sku', receivables: 'name', payables: 'name', attendance: 'date' }[tab] || 'name';
}

function SummaryBar({ data }) {
  if (!data) return null;
  const items = [];
  if (data.totals?.revenue !== undefined) items.push(['Revenue', formatMoney(data.totals.revenue)]);
  if (data.totals?.total !== undefined) items.push(['Total', formatMoney(data.totals.total)]);
  if (data.totals?.paid !== undefined) items.push(['Paid', formatMoney(data.totals.paid)]);
  if (data.totals?.due !== undefined) items.push(['Due', formatMoney(data.totals.due)]);
  if (data.total !== undefined) items.push(['Total', formatMoney(data.total)]);
  if (data.totalValue !== undefined) items.push(['Stock Value', formatMoney(data.totalValue)]);
  if (data.lowCount !== undefined) items.push(['Low Stock', data.lowCount]);
  if (data.count !== undefined) items.push(['Records', data.count]);
  if (!items.length) return null;
  return (
    <Row className="g-2 mb-3">
      {items.map(([label, value]) => (
        <Col xs={6} md={3} key={label}>
          <Card body className="py-2">
            <div className="text-muted small text-uppercase">{label}</div>
            <div className="h5 mb-0">{value}</div>
          </Card>
        </Col>
      ))}
    </Row>
  );
}

function ProfitView({ data }) {
  if (!data) return null;
  const rows = [
    ['Revenue', data.revenue, 'success'],
    ['Cost of Goods Sold (COGS)', -data.cogs, 'secondary'],
    ['Gross Profit', data.grossProfit, 'primary'],
    ['Operating Expenses', -data.expenses, 'secondary'],
    ['Net Profit', data.netProfit, data.netProfit >= 0 ? 'success' : 'danger'],
  ];
  return (
    <Card>
      <Card.Body>
        <h6 className="text-muted mb-3">Profit &amp; Loss ({data.salesCount} sales)</h6>
        {rows.map(([label, value, variant], i) => (
          <div key={label} className={`d-flex justify-content-between py-2 ${i === rows.length - 1 ? 'border-top fw-bold fs-5' : 'border-bottom'}`}>
            <span>{label}</span>
            <span className={`text-${variant}`}>{formatMoney(value)}</span>
          </div>
        ))}
      </Card.Body>
    </Card>
  );
}
