import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, CornerDownLeft, Package, Contact, Factory, Banknote } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce.js';
import { productsApi, customersApi, suppliersApi, salesApi } from '../api/resources.js';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Global palette: jump to a page AND search records (products, customers,
 * suppliers, invoices). Opened with Ctrl/⌘+K. Props: nav, open, onClose.
 */
export default function CommandPalette({ nav, open, onClose }) {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const base = isAdmin ? '/admin' : '/app';
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const debounced = useDebounce(q, 250);
  const term = debounced.trim();

  const pages = useMemo(
    () => nav.flatMap((g) => g.items.map((it) => ({ ...it, section: g.section }))),
    [nav]
  );

  const pageMatches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return pages;
    return pages.filter((it) => it.label.toLowerCase().includes(s) || it.section.toLowerCase().includes(s));
  }, [pages, q]);

  // Record search — only hit endpoints the current role can read.
  const { data: records } = useQuery({
    queryKey: ['cmdk-search', term, isAdmin],
    enabled: open && term.length >= 2,
    staleTime: 30_000,
    queryFn: async () => {
      const calls = [
        productsApi.list({ search: term, limit: 5 }).then((r) => ({ k: 'product', rows: r.data || [] })),
        customersApi.list({ search: term, limit: 5 }).then((r) => ({ k: 'customer', rows: r.data || [] })),
      ];
      if (isAdmin) {
        calls.push(suppliersApi.list({ search: term, limit: 5 }).then((r) => ({ k: 'supplier', rows: r.data || [] })));
        calls.push(salesApi.list({ search: term, limit: 5 }).then((r) => ({ k: 'sale', rows: r.data || [] })));
      }
      const settled = await Promise.allSettled(calls);
      const out = [];
      const META = {
        product: { icon: Package, to: 'products', label: (x) => x.name, sub: (x) => x.sku },
        customer: { icon: Contact, to: 'customers', label: (x) => x.name, sub: (x) => x.phone || 'Customer' },
        supplier: { icon: Factory, to: 'suppliers', label: (x) => x.name, sub: (x) => x.phone || 'Supplier' },
        sale: { icon: Banknote, to: 'sales', label: (x) => x.invoiceNo || 'Sale', sub: (x) => x.customer?.name || 'Invoice' },
      };
      for (const s of settled) {
        if (s.status !== 'fulfilled') continue;
        const m = META[s.value.k];
        for (const row of s.value.rows) {
          out.push({
            kind: 'record',
            icon: m.icon,
            label: m.label(row),
            section: s.value.k,
            sub: m.sub(row),
            to: `${base}/${m.to}?q=${encodeURIComponent(m.label(row))}`,
          });
        }
      }
      return out;
    },
  });

  // Combined, keyboard-navigable result list.
  const results = useMemo(() => {
    const p = pageMatches.map((it) => ({ ...it, kind: 'page' }));
    return [...p, ...(records || [])];
  }, [pageMatches, records]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => setActive(0), [q, records]);

  useEffect(() => {
    listRef.current?.children?.[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const go = (it) => {
    if (!it) return;
    onClose();
    navigate(it.to);
  };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div className="mt-cmdk-backdrop" onClick={onClose}>
      <div className="mt-cmdk" onClick={(e) => e.stopPropagation()} onKeyDown={onKey} role="dialog" aria-modal="true">
        <div className="mt-cmdk-input">
          <Search size={18} className="text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pages, products, customers, invoices…"
            aria-label="Search"
          />
          <kbd>esc</kbd>
        </div>
        <div className="mt-cmdk-list" ref={listRef}>
          {results.length === 0 && <div className="mt-cmdk-empty">{term.length >= 2 ? 'No matches' : 'No matching pages'}</div>}
          {results.map((it, i) => {
            const Icon = it.icon;
            return (
              <button
                key={`${it.kind}-${it.to}-${i}`}
                type="button"
                className={`mt-cmdk-item ${i === active ? 'active' : ''}`}
                onMouseMove={() => setActive(i)}
                onClick={() => go(it)}
              >
                <span className="mt-cmdk-ic">{Icon && <Icon size={16} />}</span>
                <span className="mt-cmdk-label">
                  {it.label}
                  {it.sub && <span className="mt-cmdk-sub"> · {it.sub}</span>}
                </span>
                <span className="mt-cmdk-section">{it.kind === 'record' ? it.section : it.section}</span>
                {i === active && <CornerDownLeft size={14} className="mt-cmdk-enter" />}
              </button>
            );
          })}
        </div>
        <div className="mt-cmdk-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
