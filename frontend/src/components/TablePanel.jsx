/**
 * Wraps a list page's toolbar (search/filters) and its DataTable in a single
 * contained card, so controls and data read as one unit instead of floating.
 */
export default function TablePanel({ toolbar, children }) {
  return (
    <div className="card mt-panel">
      {toolbar && <div className="mt-panel-toolbar">{toolbar}</div>}
      {children}
    </div>
  );
}
