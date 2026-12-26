import "./Logo.css";

export function BrandLogo({ light = false, footer = false, href = "/", onClick, testId = "brand-logo" }) {
  return (
    <a className={`logo${light ? " logo-light" : ""}${footer ? " logo-footer" : ""}`} href={href} onClick={onClick} data-testid={testId} aria-label="Rachivyora — Where art meets soul">
      <span className="logo-mark" aria-hidden="true"><svg viewBox="0 0 44 44" fill="none"><circle className="logo-ring" cx="22" cy="22" r="19.25"/><circle className="logo-ring-inner" cx="22" cy="22" r="16.3"/><path className="logo-monogram" d="M15 32V12h8.2c5 0 7.8 2.3 7.8 6.2s-2.8 6.3-7.8 6.3H15m8.2 0L31 32"/><path className="logo-flourish" d="M9 12.5c1.8-2.3 4-3.9 6.8-4.8"/><circle className="logo-seed" cx="33.5" cy="11.2" r="1.25"/></svg></span>
      <span>Rachivyora<br /><em>Where art meets soul</em></span>
    </a>
  );
}
