import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

/* ── Scroll reveal ─────────────────────────────────────────
   One entrance, reused. Elements that are already on screen
   when the observer attaches reveal immediately. */
function useScrollReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("revealed");
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/** Smooth scroll, unless the visitor asked for less motion. */
function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

/* ── Platform marks for the compatibility strip ── */
const PLATFORM_LOGOS = [
  { name: "GitHub", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg> },
  { name: "LinkedIn", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg> },
  { name: "X", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
  { name: "YouTube", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.507a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11c1.871.507 9.388.507 9.388.507s7.517 0 9.388-.507a3.003 3.003 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg> },
  { name: "Instagram", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg> },
  { name: "Discord", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.077.077 0 00-.041-.106 13.094 13.094 0 01-1.873-.894.077.077 0 01-.008-.128c.126-.093.252-.19.372-.287a.075.075 0 01.077-.011c3.92 1.793 8.18 1.793 12.061 0a.073.073 0 01.078.009c.12.099.246.195.373.289a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.894.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.156-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.156 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.156-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.156 2.418z"/></svg> },
  { name: "Spotify", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.49 17.3c-.22.36-.685.48-1.05.26-2.81-1.72-6.34-2.11-10.51-1.16-.41.09-.82-.16-.92-.57-.09-.41.16-.82.57-.92 4.56-1.04 8.46-.6 11.6 1.32.36.21.48.68.26 1.05zm1.46-3.27c-.28.45-.87.6-1.32.32-3.22-1.98-8.12-2.55-11.93-1.39-.5.15-1.03-.14-1.18-.65-.15-.5.14-1.03.65-1.18 4.35-1.32 9.77-.68 13.46 1.58.45.28.6.87.32 1.32zm.12-3.37c-.34.56-1.08.74-1.64.4-4-2.38-10.61-2.65-14.47-1.48-.62.19-1.28-.15-1.47-.77-.19-.62.15-1.28.77-1.47 4.61-1.4 11.91-1.08 16.53 1.67.57.34.75 1.08.4 1.65z"/></svg> },
  { name: "LeetCode", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M13.483 0a1.374 1.374 0 00-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 00-1.209 2.104 5.35 5.35 0 00-.125.513 5.527 5.527 0 00.062 2.362 5.83 5.83 0 00.349 1.017 5.938 5.938 0 001.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 00-1.951-.003l-2.396 2.392a3.021 3.021 0 01-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 01.066-.523 2.545 2.545 0 01.619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 00-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0013.483 0zm-2.866 12.815a1.38 1.38 0 00-1.38 1.382 1.38 1.38 0 001.38 1.382H20.79a1.38 1.38 0 001.38-1.382 1.38 1.38 0 00-1.38-1.382z"/></svg> },
];

/* ── The product mark ── */
function Mark({ className = "w-7 h-7", glyph = "w-3.5 h-3.5" }) {
  return (
    <span
      className={`${className} rounded-[6px] border flex items-center justify-center shrink-0`}
      style={{ background: "var(--surface-2)", borderColor: "var(--border)", color: "var(--text-primary)" }}
    >
      <svg viewBox="0 0 24 24" className={glyph} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
      </svg>
    </span>
  );
}

/* ── The moment: a public profile rendered as an index card ──
   This is what the product actually produces, so it carries the
   colour and the detail while everything around it stays quiet.
   Its rows settle into place once on load — the single piece of
   motion on the page, and it shows what reordering looks like. */
function ProfileCard() {
  const sampleLinks = [
    { label: "github.com/alexrivera", tab: "Code" },
    { label: "linkedin.com/in/alexrivera", tab: "Career" },
    { label: "alexrivera.dev", tab: "Work" },
    { label: "x.com/alexrivera", tab: "Social" },
  ];

  return (
    <div
      className="w-full max-w-[380px] rounded-[14px] border overflow-hidden"
      style={{ background: "var(--surface-1)", borderColor: "var(--border)", boxShadow: "var(--shadow-lg)" }}
    >
      {/* Address strip */}
      <div
        className="flex items-center justify-between gap-3 px-4 h-10 border-b"
        style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
      >
        <span className="font-mono-meta text-[12px] truncate" style={{ color: "var(--text-tertiary)" }}>
          linkhub.app/alexrivera
        </span>
        <span className="flex items-center gap-1.5 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent)" }} />
          <span className="font-mono-meta text-[12px]" style={{ color: "var(--text-secondary)" }}>live</span>
        </span>
      </div>

      <div className="p-5">
        {/* Identity */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-12 h-12 rounded-full overflow-hidden border shrink-0"
            style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
          >
            <img
              src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix"
              alt=""
              className="w-full h-full"
              width="48"
              height="48"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
              Alex Rivera
            </p>
            <p className="text-[13px] truncate" style={{ color: "var(--text-secondary)" }}>
              Systems and interface engineer
            </p>
          </div>
        </div>

        {/* Signature: the ruled tab that labels the drawer */}
        <div className="tab-rule mb-3">
          <span className="tab-rule__label">Links</span>
          <span className="tab-rule__line" />
          <span className="tab-rule__count">4</span>
        </div>

        <div className="flex flex-col gap-2">
          {sampleLinks.map((link, i) => (
            <div
              key={link.label}
              className="animate-settle flex items-center justify-between gap-3 h-11 px-3 rounded-[8px] border"
              style={{
                background: "var(--surface-0)",
                borderColor: "var(--border)",
                animationDelay: `${320 + i * 60}ms`,
              }}
            >
              <span className="font-mono-meta text-[12px] truncate" style={{ color: "var(--text-primary)" }}>
                {link.label}
              </span>
              <span className="font-mono-meta text-[12px] shrink-0" style={{ color: "var(--text-tertiary)" }}>
                {link.tab}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── The dashboard, as it actually looks ── */
function DashboardPreview() {
  const rows = [
    { title: "GitHub", url: "github.com/alexrivera", tab: "Code" },
    { title: "LinkedIn", url: "linkedin.com/in/alexrivera", tab: "Career" },
    { title: "Personal portfolio", url: "alexrivera.dev", tab: "Work" },
    { title: "X", url: "x.com/alexrivera", tab: "Social" },
  ];

  return (
    <div
      className="rounded-[18px] border overflow-hidden"
      style={{ background: "var(--surface-1)", borderColor: "var(--border)", boxShadow: "var(--shadow-lg)" }}
    >
      {/* Window chrome */}
      <div
        className="flex items-center justify-between gap-4 px-4 h-11 border-b"
        style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--surface-3)" }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--surface-3)" }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--surface-3)" }} />
          </span>
          <span className="font-mono-meta text-[12px] truncate" style={{ color: "var(--text-tertiary)" }}>
            linkhub.app
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6" style={{ background: "var(--surface-0)" }}>
        {/* Profile row */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-[10px] border mb-5"
          style={{ background: "var(--surface-1)", borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-full overflow-hidden border shrink-0"
              style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
            >
              <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix" alt="" className="w-full h-full" width="44" height="44" />
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-medium truncate" style={{ color: "var(--text-primary)" }}>Alex Rivera</p>
              <p className="font-mono-meta text-[12px] truncate" style={{ color: "var(--text-tertiary)" }}>
                linkhub.app/alexrivera
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="btn-ghost text-[13px] px-3 py-1.5">Edit</span>
            <span className="btn-primary text-[13px] px-3 py-1.5">Add link</span>
          </div>
        </div>

        <div className="tab-rule mb-3">
          <span className="tab-rule__label">Links</span>
          <span className="tab-rule__line" />
          <span className="tab-rule__count">4</span>
        </div>

        <div className="flex flex-col gap-2">
          {rows.map((row) => (
            <div
              key={row.title}
              className="flex items-center gap-3 h-12 px-3 rounded-[10px] border"
              style={{ background: "var(--surface-1)", borderColor: "var(--border)" }}
            >
              <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" className="shrink-0" style={{ color: "var(--text-tertiary)", opacity: 0.4 }}>
                <circle cx="3" cy="3" r="1.2" /><circle cx="7" cy="3" r="1.2" />
                <circle cx="3" cy="8" r="1.2" /><circle cx="7" cy="8" r="1.2" />
                <circle cx="3" cy="13" r="1.2" /><circle cx="7" cy="13" r="1.2" />
              </svg>
              <span className="text-[14px] font-medium shrink-0" style={{ color: "var(--text-primary)" }}>
                {row.title}
              </span>
              <span className="font-mono-meta text-[12px] truncate hidden sm:inline" style={{ color: "var(--text-tertiary)" }}>
                {row.url}
              </span>
              <span className="font-mono-meta text-[12px] ml-auto shrink-0" style={{ color: "var(--text-tertiary)" }}>
                {row.tab}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Section heading: left aligned, no eyebrow ── */
function SectionHeading({ title, subtitle }) {
  const ref = useScrollReveal();
  return (
    <div ref={ref} className="scroll-reveal max-w-2xl mb-10">
      <h2 className="font-display text-[26px] sm:text-[30px] leading-[1.15]" style={{ color: "var(--text-primary)" }}>
        {title}
      </h2>
      {subtitle && (
        <p className="text-[15px] leading-relaxed mt-3" style={{ color: "var(--text-secondary)" }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const platformsRef = useScrollReveal();
  const stepsRef = useScrollReveal();
  const featuresRef = useScrollReveal();
  const dashboardRef = useScrollReveal();
  const ctaRef = useScrollReveal();

  const iconProps = {
    className: "w-[18px] h-[18px]",
    fill: "none",
    viewBox: "0 0 24 24",
    stroke: "currentColor",
    strokeWidth: 1.5,
  };

  const FEATURES = [
    {
      title: "One address",
      desc: "Your repositories, client work, socials and contact points sit behind a single URL you hand out.",
      icon: <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>,
    },
    {
      title: "Order by hand",
      desc: "Drag rows with a pointer or a thumb. The order you leave them in is the order visitors see.",
      icon: <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M3 7h4m0 0l-2-2m2 2L5 9m14-2h-4m0 0l2-2m-2 2l2 2M3 17h4m0 0l-2-2m2 2l-2 2m14-2h-4m0 0l2-2m-2 2l2 2M9 12h6" /></svg>,
    },
    {
      title: "Grouped by tab",
      desc: "Entries file themselves under Work, Code, Social and Contact, so a visitor finds one thing fast.",
      icon: <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>,
    },
    {
      title: "Dark and light",
      desc: "Two readable themes on a warm neutral ramp, and five accent inks. Your choice travels to your public page.",
      icon: <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>,
    },
    {
      title: "A name you pick",
      desc: "Claim a username and your page answers at /yourname instead of an identifier nobody can repeat.",
      icon: <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>,
    },
    {
      title: "Sign in with Google",
      desc: "Authentication runs through Firebase. There is no separate password to choose, forget or reset.",
      icon: <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
    },
  ];

  const STEPS = [
    { num: "01", title: "Sign in with Google", desc: "One click. Your profile and link store are created in Firestore straight away." },
    { num: "02", title: "File your links", desc: "Add your work, code and social links, then drag them into the order you want." },
    { num: "03", title: "Hand out the address", desc: "Put your LinkHub URL in a resume, a bio or a message. It loads fast and reads on a phone." },
  ];

  return (
    <div className="flex flex-col relative min-h-screen" style={{ background: "var(--surface-0)", color: "var(--text-primary)" }}>
      {/* ═══ Header ═══ */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          background: scrolled ? "var(--surface-0)" : "transparent",
          borderColor: scrolled ? "var(--border)" : "transparent",
          transition: "background-color var(--dur-mid) var(--ease), border-color var(--dur-mid) var(--ease)",
        }}
      >
        <div className="max-w-5xl mx-auto w-full px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Mark className="w-7 h-7" />
            <span className="font-display text-[16px]">LinkHub</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/about")}
              className="text-[14px] bg-transparent border-none p-0"
              style={{ color: "var(--text-secondary)", transition: "color var(--dur-fast) var(--ease)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-primary)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
            >
              About
            </button>
            <button onClick={() => navigate("/login")} className="btn-primary h-9 px-4 text-[14px]">
              Sign in
            </button>
          </div>
        </div>
      </header>

      {/* ═══ Hero ═══ */}
      <section className="w-full max-w-5xl mx-auto px-6 pt-14 pb-20 lg:pt-0 lg:pb-24 lg:min-h-[calc(100svh-3.5rem)] lg:flex lg:items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center w-full">
          <div className="lg:col-span-6">
            <h1
              className="text-display text-[38px] sm:text-[48px] lg:text-[58px] animate-fade-in-up"
              style={{ color: "var(--text-primary)" }}
            >
              All your work and profiles at one address
            </h1>

            <p
              className="text-[17px] lg:text-[18px] leading-[1.6] mt-6 max-w-[34rem] animate-fade-in-up"
              style={{ color: "var(--text-secondary)", animationDelay: "80ms" }}
            >
              A directory for your portfolio, code and socials. You decide what goes in it and what order it reads in.
            </p>

            <div
              className="flex flex-col sm:flex-row sm:items-center gap-3 mt-9 animate-fade-in-up"
              style={{ animationDelay: "160ms" }}
            >
              <button
                id="hero-cta-primary"
                onClick={() => navigate("/login")}
                className="btn-primary h-11 px-5 text-[14px]"
              >
                Continue with Google
              </button>
              <button
                id="hero-cta-secondary"
                onClick={() => scrollToId("dashboard-preview")}
                className="btn-ghost h-11 px-5 text-[14px]"
              >
                See the dashboard
              </button>
            </div>

            <div
              className="mt-10 pt-6 border-t flex flex-wrap items-center gap-x-6 gap-y-2 font-mono-meta text-[12px] animate-fade-in-up"
              style={{ borderColor: "var(--border)", color: "var(--text-tertiary)", animationDelay: "240ms" }}
            >
              <span>No trackers</span>
              <span>Drag to reorder</span>
              <span>Saves as you go</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end animate-fade-in" style={{ animationDelay: "120ms" }}>
            <ProfileCard />
          </div>
        </div>
      </section>

      {/* ═══ Works with ═══ */}
      <section className="border-y py-6" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
        <div ref={platformsRef} className="scroll-reveal max-w-5xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
            <span className="font-mono-meta text-[12px] shrink-0" style={{ color: "var(--text-tertiary)" }}>
              Works with
            </span>
            <div className="flex items-center flex-wrap gap-x-6 gap-y-3" style={{ color: "var(--text-secondary)" }}>
              {PLATFORM_LOGOS.map((p) => (
                <div key={p.name} className="flex items-center gap-2">
                  {p.icon}
                  <span className="text-[13px]">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Dashboard ═══ */}
      <section id="dashboard-preview" className="py-20 sm:py-24 px-6 max-w-5xl mx-auto w-full">
        <SectionHeading
          title="The dashboard is a list, and that is all"
          subtitle="Add a link, drag it where it belongs, publish. Nothing to configure before it works."
        />
        <div ref={dashboardRef} className="scroll-reveal">
          <DashboardPreview />
        </div>
      </section>

      {/* ═══ Three steps ═══ */}
      <section className="py-20 sm:py-24 px-6 border-t" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
        <div className="max-w-5xl mx-auto w-full">
          <SectionHeading title="Three steps" subtitle="Your public address is working in about a minute." />

          <div
            ref={stepsRef}
            className="scroll-reveal grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x"
            style={{ borderColor: "var(--border)" }}
          >
            {STEPS.map((step, i) => (
              <div key={step.num} className={i === 0 ? "md:pr-8" : "md:px-8"} style={{ borderColor: "var(--border)" }}>
                <span className="font-mono-meta text-[12px] block mb-3" style={{ color: "var(--text-tertiary)" }}>
                  {step.num}
                </span>
                <h3 className="text-[16px] font-medium mb-2" style={{ color: "var(--text-primary)" }}>
                  {step.title}
                </h3>
                <p className="text-[14px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ What it does ═══ */}
      <section className="py-20 sm:py-24 px-6 max-w-5xl mx-auto w-full">
        <SectionHeading title="What it does" subtitle="Six things, each one you can see on the screen above." />

        <div ref={featuresRef} className="scroll-reveal grid grid-cols-1 md:grid-cols-2 gap-x-12">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="flex gap-4 py-6 border-t"
              style={{ borderColor: "var(--border)" }}
            >
              <span className="shrink-0 mt-0.5" style={{ color: "var(--text-tertiary)" }}>
                {feature.icon}
              </span>
              <div className="min-w-0">
                <h3 className="text-[15px] font-medium mb-1.5" style={{ color: "var(--text-primary)" }}>
                  {feature.title}
                </h3>
                <p className="text-[14px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {feature.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ Close ═══ */}
      <section className="pb-24 px-6 max-w-5xl mx-auto w-full">
        <div
          ref={ctaRef}
          className="scroll-reveal rounded-[18px] border p-10 sm:p-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-8"
          style={{ background: "var(--surface-1)", borderColor: "var(--border)" }}
        >
          <div className="max-w-md">
            <h2 className="font-display text-[26px] sm:text-[30px] leading-[1.15]" style={{ color: "var(--text-primary)" }}>
              Start your directory
            </h2>
            <p className="text-[15px] leading-relaxed mt-3" style={{ color: "var(--text-secondary)" }}>
              Sign in with Google, add your first link, and hand out the address.
            </p>
          </div>
          <button
            id="final-cta"
            onClick={() => navigate("/login")}
            className="btn-primary h-11 px-5 text-[14px] shrink-0 self-start sm:self-auto"
          >
            Continue with Google
          </button>
        </div>
      </section>

      {/* ═══ Footer ═══ */}
      <footer className="border-t py-8" style={{ borderColor: "var(--border)", background: "var(--surface-0)" }}>
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2.5">
            <Mark className="w-6 h-6" glyph="w-3 h-3" />
            <span className="text-[14px]" style={{ color: "var(--text-secondary)" }}>LinkHub</span>
          </div>

          <div className="flex items-center gap-6 text-[13px]" style={{ color: "var(--text-tertiary)" }}>
            <button onClick={() => navigate("/about")} className="bg-transparent border-none p-0" style={{ color: "inherit" }}>
              About
            </button>
            <button onClick={() => scrollToId("dashboard-preview")} className="bg-transparent border-none p-0" style={{ color: "inherit" }}>
              Dashboard
            </button>
            <button onClick={() => navigate("/login")} className="bg-transparent border-none p-0" style={{ color: "inherit" }}>
              Sign in
            </button>
          </div>

          <span className="font-mono-meta text-[12px]" style={{ color: "var(--text-tertiary)" }}>
            React and Firebase
          </span>
        </div>
      </footer>
    </div>
  );
}
