import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CornerDownLeft } from 'lucide-react';

/**
 * Global "jump to page" palette. Opened with Ctrl/⌘+K (handled by parent).
 * Props: nav (grouped nav config), open, onClose
 */
export default function CommandPalette({ nav, open, onClose }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const items = useMemo(
    () => nav.flatMap((g) => g.items.map((it) => ({ ...it, section: g.section }))),
    [nav]
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter(
      (it) => it.label.toLowerCase().includes(s) || it.section.toLowerCase().includes(s)
    );
  }, [items, q]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);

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
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(filtered[active]);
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
            placeholder="Jump to a page…"
            aria-label="Search pages"
          />
          <kbd>esc</kbd>
        </div>
        <div className="mt-cmdk-list" ref={listRef}>
          {filtered.length === 0 && <div className="mt-cmdk-empty">No matching pages</div>}
          {filtered.map((it, i) => {
            const Icon = it.icon;
            return (
              <button
                key={it.to}
                type="button"
                className={`mt-cmdk-item ${i === active ? 'active' : ''}`}
                onMouseMove={() => setActive(i)}
                onClick={() => go(it)}
              >
                <span className="mt-cmdk-ic">{Icon && <Icon size={16} />}</span>
                <span className="mt-cmdk-label">{it.label}</span>
                <span className="mt-cmdk-section">{it.section}</span>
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
