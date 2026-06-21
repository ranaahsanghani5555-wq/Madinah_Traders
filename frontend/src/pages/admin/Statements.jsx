import { useState } from 'react';
import { Card, Form, Row, Col, Button } from 'react-bootstrap';
import { Download, BookText } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import { LoadingState, EmptyState } from '../../components/States.jsx';
import { reportsApi, customersApi, suppliersApi } from '../../api/resources.js';
import { api, apiError } from '../../api/client.js';
import { formatMoney, formatDate } from '../../utils/format.js';

export default function Statements() {
  const [model, setModel] = useState('Customer');
  const [party, setParty] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [exporting, setExporting] = useState(false);

  const partyApi = model === 'Customer' ? customersApi : suppliersApi;
  const { data: parties } = useQuery({
    queryKey: [model.toLowerCase(), 'all'],
    queryFn: () => partyApi.list({ limit: 500 }),
  });

  const params = { party, model, from: from || undefined, to: to || undefined };
  const { data, isLoading } = useQuery({
    queryKey: ['statement', params],
    queryFn: () => reportsApi.statement(params),
    enabled: !!party,
  });

  const handleExport = async () => {
    if (!party) return;
    setExporting(true);
    try {
      const res = await api.get('/reports/statement', { params: { ...params, format: 'csv' }, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `statement-${data?.party?.name || 'party'}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader title="Statements" subtitle="Party ledger with running balance" />

      <Card className="mb-3">
        <Card.Body>
          <Row className="g-2 align-items-end">
            <Col xs={6} md={2}>
              <Form.Label className="form-label">Account</Form.Label>
              <Form.Select value={model} onChange={(e) => { setModel(e.target.value); setParty(''); }}>
                <option value="Customer">Customer</option>
                <option value="Supplier">Supplier</option>
              </Form.Select>
            </Col>
            <Col xs={6} md={4}>
              <Form.Label className="form-label">{model}</Form.Label>
              <Form.Select value={party} onChange={(e) => setParty(e.target.value)}>
                <option value="">— select —</option>
                {(parties?.data || []).map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="form-label">From</Form.Label>
              <Form.Control type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="form-label">To</Form.Label>
              <Form.Control type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </Col>
            <Col xs={12} md={2}>
              <Button variant="outline-success" className="w-100 d-inline-flex align-items-center justify-content-center gap-1" onClick={handleExport} disabled={!party || exporting}>
                <Download size={15} /> {exporting ? 'Exporting…' : 'CSV'}
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {!party ? (
        <Card><EmptyState message="Select an account" hint="Pick a customer or supplier to view their ledger." icon={<BookText size={20} />} /></Card>
      ) : isLoading ? (
        <LoadingState />
      ) : (
        <>
          <div className="mt-stat-strip mb-3" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="mt-stat"><div className="mt-stat-label">Account</div><div className="mt-stat-value" style={{ fontSize: '1.1rem' }}>{data?.party?.name}</div></div>
            <div className="mt-stat"><div className="mt-stat-label">Opening</div><div className="mt-stat-value">{formatMoney(data?.opening)}</div></div>
            <div className="mt-stat"><div className="mt-stat-label">{model === 'Customer' ? 'Receivable' : 'Payable'}</div><div className={`mt-stat-value ${data?.totals?.closing > 0 ? 'mt-text-red' : ''}`}>{formatMoney(data?.totals?.closing)}</div></div>
            <div className="mt-stat"><div className="mt-stat-label">Entries</div><div className="mt-stat-value">{data?.rows?.length || 0}</div></div>
          </div>

          <Card className="mt-panel">
            <div className="table-responsive">
              <table className="table mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Date</th><th>Type</th><th>Reference</th>
                    <th className="text-end">Debit</th><th className="text-end">Credit</th><th className="text-end">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="text-muted">
                    <td colSpan={5}><em>Opening balance</em></td>
                    <td className="text-end fw-semibold">{formatMoney(data?.opening)}</td>
                  </tr>
                  {(data?.rows || []).map((r, i) => (
                    <tr key={i}>
                      <td>{formatDate(r.date)}</td>
                      <td><span className="mt-pill mt-pill-secondary">{r.type}</span></td>
                      <td>{r.ref || '—'}</td>
                      <td className="text-end">{r.debit ? formatMoney(r.debit) : '—'}</td>
                      <td className="text-end mt-text-emerald">{r.credit ? formatMoney(r.credit) : '—'}</td>
                      <td className="text-end fw-semibold">{formatMoney(r.balance)}</td>
                    </tr>
                  ))}
                  {!data?.rows?.length && (
                    <tr><td colSpan={6} className="text-center text-muted py-4">No transactions in this range.</td></tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="fw-bold" style={{ borderTop: '2px solid var(--mt-border-strong)' }}>
                    <td colSpan={3}>Closing balance</td>
                    <td className="text-end">{formatMoney(data?.totals?.debit)}</td>
                    <td className="text-end">{formatMoney(data?.totals?.credit)}</td>
                    <td className="text-end">{formatMoney(data?.totals?.closing)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>
        </>
      )}
    </>
  );
}
