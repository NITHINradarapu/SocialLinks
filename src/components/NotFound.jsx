import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <div className="w-full max-w-sm animate-fade-in flex flex-col items-center">
        <span className="text-[12px] font-mono-meta mb-4" style={{ color: 'var(--text-tertiary)' }}>
          404
        </span>

        <h1 className="text-[26px] font-display mb-2" style={{ color: 'var(--text-primary)' }}>
          Page not found
        </h1>

        <p className="text-[14px] mb-7 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          There is no page or profile at this address.
        </p>

        <button
          onClick={() => navigate("/")}
          className="btn-primary h-10 px-4 text-[14px] inline-flex items-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Return home</span>
        </button>
      </div>
    </div>
  );
}
