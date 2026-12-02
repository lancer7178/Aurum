"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu } from "lucide-react";
import { useRef } from "react";
import { LOCALE_COOKIE, NAV_ROUTES, sectionPath, type Copy, type Locale } from "@/lib/workspace";

export default function Navigation({ lang, copy }: {lang: Locale; copy: Copy}) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const other = lang === "ar" ? "en" : "ar";
  const alternate = `/${other}${pathname.slice(3)}`;

  function links() {
    return NAV_ROUTES.map((section) => {
      const href = sectionPath(lang, section);
      const current = href === pathname ? "page" : section === "market" && pathname === sectionPath(lang, "compare") ? "location" : undefined;
      return <Link href={href} key={section} aria-current={current}
        onClick={() => { if (menu.current) menu.current.open = false; }}>
        {copy[section]}
      </Link>;
    });
  }

  return (
    <header className="aurum-header">
      <div className="aurum-nav-frame">
        <Link href={sectionPath(lang, "overview")} className="aurum-wordmark">
          <Image src="/aurum.png" width={38} height={38} alt="" priority />
          <span>AURUM <strong>TRACKER</strong></span>
        </Link>
        <nav className="aurum-desktop-nav" aria-label={copy.navigation}>{links()}</nav>
        <div className="aurum-nav-actions">
          <Link className="aurum-language" href={alternate} hrefLang={other} onClick={() => {
            document.cookie = `${LOCALE_COOKIE}=${other}; Path=/; Max-Age=31536000; SameSite=Lax`;
          }}>
            <Globe size={16} aria-hidden="true" /> {copy.switchLanguage}
          </Link>
          <details className="aurum-mobile-menu" ref={menu} onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.preventDefault();
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }}>
            <summary aria-label={copy.menu}><Menu size={20} aria-hidden="true" /></summary>
            <nav aria-label={copy.navigation}>{links()}</nav>
          </details>
        </div>
      </div>
    </header>
  );
}
