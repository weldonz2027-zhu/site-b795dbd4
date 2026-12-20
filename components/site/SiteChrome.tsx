"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

export type ChromeProps = { config: SiteConfig; path?: string; language?: string };

const norm = (p?: string) => (p || "/").replace(/\/+$/, "") || "/";
const isCurrent = (href: string, path?: string) => norm(href) === norm(path);

/** The header's current path: the router's when the page is open, else the one the page passed. */
export function useCurrentPath(fallback?: string): string | undefined {
  // usePathname keeps aria-current right without each page passing currentPath.
  return usePathname() || fallback;
}

function NavLink({ href, label, current }: { href: string; label: string; current?: "page" }) {
  return <a href={href} aria-current={current}>{label}</a>;
}

function Logo({ config }: { config: SiteConfig }) {
  const name = config.brandName || "个人所得税计算器";
  if (config.brandLogo) {
    return (
      <a className="ss-brand ss-site-brand" href="/" aria-label={`${name}首页`}>
        <span className="ss-brand-mark" aria-hidden="true"><img src={config.brandLogo} alt="" width="32" height="32" /></span>
        <span className="ss-brand-name">{name}</span>
      </a>
    );
  }
  return <a className="ss-brand ss-site-brand" href="/" aria-label={`${name}首页`}><span className="ss-brand-name">{name}</span></a>;
}

/** The shared header: brand left, nav links grouped, every page reachable here or in the footer. `currentPath` is optional: the header reads the open page's path itself. */
export function SiteHeader({ config, path, currentPath, language }: ChromeProps & { currentPath?: string }) {
  const ui = uiStringsFor(language || "zh-CN");
  // The open page's path from the router, else the one the page passed.
  const activePath = useCurrentPath(currentPath ?? path);
  const currentOf = (href: string) => (isCurrent(href, activePath) ? "page" : undefined);
  const nav = config.nav || [];
  return (
    <header className="ss-header ss-lines ss-site-header" data-chrome="site">
      <div className="ss-header-row">
        <Logo config={config} />
        {nav.length ? (
          <nav className="ss-header-nav" aria-label={ui.footerTitle}>
            {nav.map((item) => <NavLink key={item.href} href={item.href} label={item.label} current={currentOf(item.href)} />)}
          </nav>
        ) : null}
        <details className="ss-header-menu">
          <summary aria-label={ui.menuLabel}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 6h14M3 10h14M3 14h14" /></svg>
          </summary>
          <nav className="ss-header-drawer" aria-label={ui.menuLabel}>
            {nav.map((item) => <NavLink key={item.href} href={item.href} label={item.label} current={currentOf(item.href)} />)}
            {(config.footerGroups || []).flatMap((g) => g.links).filter((l) => l.href !== "/" && !nav.some((n) => n.href === l.href)).map((l) => <NavLink key={l.href} href={l.href} label={l.label} current={currentOf(l.href)} />)}
          </nav>
        </details>
      </div>
    </header>
  );
}

/** The footer: every inner page in its group, then the small print. */
export function SiteFooter({ config, language }: ChromeProps) {
  const ui = uiStringsFor(language || "zh-CN");
  return (
    <footer className="ss-footer ss-lines ss-site-footer" data-chrome="site">
      <div className="ss-container">
        <div className="ss-footer-columns">
          {(config.footerGroups || []).map((group) => (
            <div className="ss-footer-col" key={group.title}>
              <h2>{group.title}</h2>
              <ul>{group.links.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <p className="ss-smallprint">{config.footerNote}</p>
        <p className="ss-smallprint ss-credit"><a href="https://shipsite.ai" target="_blank" rel="noopener noreferrer">{ui.shipsiteLink}</a></p>
      </div>
    </footer>
  );
}

export function SkipLink({ language }: { language?: string }) {
  const ui = uiStringsFor(language || "zh-CN");
  return <a className="ss-skip" href="#ss-main">{ui.skipToContent}</a>;
}

export function SiteChrome({ config, path, language, children }: ChromeProps & { children: ReactNode }) {
  return (
    <>
      <SkipLink language={language} />
      <SiteHeader config={config} path={path} language={language} />
      <main id="ss-main">{children}</main>
      <SiteFooter config={config} path={path} language={language} />
    </>
  );
}

export default SiteChrome;
