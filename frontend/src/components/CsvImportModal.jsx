import { useState } from 'react';
import { Modal, Button, Table, Alert } from 'react-bootstrap';
import { UploadCloud } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { apiError } from '../api/client.js';

// Minimal RFC-ish CSV parser: handles quoted fields, escaped quotes, CRLF.
function parseCsv(text) {
  const rows = [];
  let field = '';
  let row = [];
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 1; } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field); rows.push(row); field = ''; row = []; }
    else if (ch !== '\r') field += ch;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

/**
 * Generic CSV importer. `fields` lists the columns we map; `importFn(rows)`
 * posts them and returns { created, skipped, errors }.
 */
export default function CsvImportModal({ show, title, fields, sample, importFn, queryKey, onClose }) {
  const qc = useQueryClient();
  const [rows, setRows] = useState(null);
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setResult(null);
    const reader = new FileReader();
    reader.onload = () => {
      const grid = parseCsv(String(reader.result));
      if (grid.length < 2) { toast.error('CSV needs a header row and at least one data row'); return; }
      const headers = grid[0].map((h) => h.trim());
      const mapped = grid.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? '').trim()])));
      setRows(mapped);
    };
    reader.readAsText(file);
  };

  const mut = useMutation({
    mutationFn: () => importFn(rows),
    onSuccess: (res) => {
      setResult(res);
      if (res.created) toast.success(`Imported ${res.created} record(s)`);
      else toast.info('No new records imported');
      qc.invalidateQueries({ queryKey: [queryKey] });
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const close = () => { setRows(null); setResult(null); setFileName(''); onClose(); };

  return (
    <Modal show={show} onHide={close} centered size="lg">
      <Modal.Header closeButton><Modal.Title className="h5">{title}</Modal.Title></Modal.Header>
      <Modal.Body>
        <p className="text-muted small mb-2">
          Upload a <b>.csv</b> with a header row. Recognized columns: <code>{fields.join(', ')}</code>.
        </p>
        {sample && (
          <pre className="mt-detail-table p-2 small" style={{ background: 'var(--mt-surface-2)', borderRadius: 8, overflowX: 'auto' }}>{sample}</pre>
        )}
        <label className="btn btn-outline-secondary d-inline-flex align-items-center gap-2 mb-2">
          <UploadCloud size={16} /> Choose CSV…
          <input type="file" accept=".csv,text/csv" hidden onChange={onFile} />
        </label>
        {fileName && <span className="ms-2 small text-muted">{fileName}</span>}

        {rows && !result && (
          <>
            <div className="small text-muted mt-2 mb-1">Preview — {rows.length} row(s), showing first 5:</div>
            <div className="table-responsive">
              <Table size="sm" className="mt-detail-table">
                <thead><tr>{fields.map((f) => <th key={f}>{f}</th>)}</tr></thead>
                <tbody>
                  {rows.slice(0, 5).map((r, i) => (
                    <tr key={i}>{fields.map((f) => <td key={f}>{r[f] || '—'}</td>)}</tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </>
        )}

        {result && (
          <Alert variant={result.errors?.length ? 'warning' : 'success'} className="mt-2 mb-0">
            <div><b>{result.created}</b> created · <b>{result.skipped}</b> skipped (duplicates){result.errors?.length ? <> · <b>{result.errors.length}</b> errors</> : ''}</div>
            {result.errors?.slice(0, 5).map((e, i) => (
              <div key={i} className="small">Row {e.row}: {e.message}</div>
            ))}
          </Alert>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="light" onClick={close}>{result ? 'Done' : 'Cancel'}</Button>
        {!result && (
          <Button variant="success" disabled={!rows || mut.isPending} onClick={() => mut.mutate()}>
            {mut.isPending ? 'Importing…' : `Import ${rows?.length || 0} row(s)`}
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
