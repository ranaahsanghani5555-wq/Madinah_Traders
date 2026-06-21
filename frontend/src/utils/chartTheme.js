/**
 * Reads the live theme colors from CSS variables so Recharts (which needs
 * concrete color values, not CSS vars) stays in sync with light/dark mode.
 * Call inside render so it recomputes when the theme changes.
 */
export function chartColors() {
  const s = typeof window !== 'undefined' ? getComputedStyle(document.documentElement) : null;
  const v = (name, fallback) => (s ? s.getPropertyValue(name).trim() || fallback : fallback);
  const border = v('--mt-border', '#e7e8ea');
  return {
    accent: v('--mt-accent', '#047857'),
    grid: border,
    axis: v('--mt-faint', '#9aa0a8'),
    tooltip: {
      background: v('--mt-surface', '#ffffff'),
      border: `1px solid ${border}`,
      borderRadius: 10,
      color: v('--mt-text', '#1c1d21'),
      boxShadow: '0 12px 32px -12px rgba(16,24,40,0.18)',
    },
  };
}
