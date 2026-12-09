"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { trackEvent } from "@/components/analytics";
import { CommandPalette } from "@/components/command-palette";
import { Button } from "@/components/ui/button";

const links = [
  ["About", "/about"],
  ["Projects", "/projects"],
  ["Work", "/work"],
  ["Notes", "/notes"],
  ["Architecture", "/architecture"],
  ["Contact", "/contact"],
];

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  function toggleRecruiterMode() {
    trackEvent("recruiter_mode_toggled", { enabled: pathname !== "/recruiter" });
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link aria-label="MK — Madhu Koppu home" className="wordmark" href="/">
          MK<span aria-hidden="true">.</span>
        </Link>
        <nav aria-label="Main navigation" className="desktop-nav">
          {links.map(([label, href]) => (
            <Link
              aria-current={pathname === href ? "page" : undefined}
              href={href}
              key={href}
            >
              {label}
            </Link>
          ))}
          <Link
            aria-current={pathname === "/recruiter" ? "page" : undefined}
            className="recruiter-link"
            href="/recruiter"
            onClick={toggleRecruiterMode}
          >
            Recruiter mode
          </Link>
        </nav>
        <div className="header-actions">
          <CommandPalette />
          <Button
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="icon-button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            size="icon"
            variant="ghost"
          >
            <Sun aria-hidden="true" className="theme-icon theme-icon-light" />
            <Moon aria-hidden="true" className="theme-icon theme-icon-dark" />
          </Button>
          <Button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="mobile-menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            size="icon"
            variant="ghost"
          >
            <Menu aria-hidden="true" />
          </Button>
        </div>
      </div>
      {menuOpen && (
        <nav aria-label="Mobile navigation" className="mobile-nav">
          {[...links, ["Recruiter mode", "/recruiter"]].map(([label, href]) => (
            <Link
              aria-current={pathname === href ? "page" : undefined}
              href={href}
              key={href}
              onClick={() => {
                if (href === "/recruiter") toggleRecruiterMode();
                setMenuOpen(false);
              }}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
