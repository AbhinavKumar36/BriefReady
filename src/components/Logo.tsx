export function Logo({ compact = false }: { compact?: boolean }) {
  return <span className="brand"><span className="brand-mark" aria-hidden><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 4.5h7.2a4.3 4.3 0 0 1 0 8.6H9.5v6.4H6V4.5Zm3.5 3v2.6h3.7a1.3 1.3 0 0 0 0-2.6H9.5Z" fill="currentColor"/><circle cx="18" cy="18" r="2.2" fill="currentColor" opacity=".65"/></svg></span>{!compact && <span className="brand-word">BriefReady<span className="brand-dot">.</span></span>}</span>
}
