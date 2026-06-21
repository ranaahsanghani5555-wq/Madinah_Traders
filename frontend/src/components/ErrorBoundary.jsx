import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * Catches render-time errors anywhere below it and shows a friendly recovery
 * screen instead of a blank white page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mt-auth-wrap p-3">
        <div className="mt-auth-card text-center" style={{ width: 440, maxWidth: '100%', padding: '2.4rem 2rem' }}>
          <span className="mt-empty-icon mx-auto mb-3" style={{ width: 52, height: 52 }}>
            <AlertTriangle size={24} />
          </span>
          <h5 className="fw-bold mb-1">Something went wrong</h5>
          <p className="text-muted small mb-4">
            An unexpected error occurred while rendering this page. Reloading usually fixes it.
          </p>
          <div className="d-flex gap-2 justify-content-center">
            <button className="btn btn-success" onClick={() => window.location.reload()}>Reload page</button>
            <button className="btn btn-light" onClick={() => { window.location.href = '/'; }}>Go home</button>
          </div>
          {import.meta.env.DEV && (
            <pre className="text-start small text-danger mt-4 mb-0" style={{ whiteSpace: 'pre-wrap' }}>
              {String(this.state.error?.message || this.state.error)}
            </pre>
          )}
        </div>
      </div>
    );
  }
}
