import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 text-center" style={{ backgroundColor: 'var(--surface-0)', color: 'var(--text-primary)' }}>
          <div className="max-w-md w-full p-8 rounded-[18px] border text-left" style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border)' }}>
            <div
              className="w-10 h-10 mb-5 rounded-[8px] flex items-center justify-center border"
              style={{ background: 'var(--danger-bg)', borderColor: 'var(--border)', color: 'var(--danger)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h1 className="text-[20px] font-display mb-2">Something went wrong</h1>
            <p className="text-[14px] mb-6 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              The page hit an unexpected error. Reloading usually clears it.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => window.location.reload()}
                className="btn-primary flex-1 h-10 text-[14px]"
              >
                Reload
              </button>
              <button
                onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/'; }}
                className="btn-ghost px-4 h-10 text-[14px]"
              >
                Home
              </button>
            </div>
            {this.state.error && (
              <pre
                className="mt-6 p-3 rounded-[8px] text-left text-[12px] overflow-auto max-h-40 font-mono-meta border"
                style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              >
                {this.state.error.toString()}
              </pre>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
