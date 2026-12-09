"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { CommandPalette } from "@/components/command-palette";
import { RecruiterToggle } from "@/components/recruiter-toggle";
import { Button } from "@/components/ui/button";

const links = [
  ["About", "/about"],
  ["Projects", "/projects"],
  ["Work", "/work"],
  ["Notes", "/notes"],
  ["Architecture", "/architecture"],
  ["Contact", "/contact"],
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const nextTheme = resolvedTheme === "light" ? "dark" : "light";

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="wordmark" href="/">
          <span aria-hidden="true" className="wordmark-mark">
            MK
          </span>
          <span className="wordmark-text">Madhu Koppu</span>
        </Link>
        <nav aria-label="Main navigation" className="desktop-nav">
          {links.map(([label, href]) => {
            const active = isActive(pathname, href);
            return (
              <Link aria-current={active ? "page" : undefined} href={href} key={href}>
                {active && (
                  <motion.span
                    aria-hidden="true"
                    className="nav-pill"
                    layoutId="nav-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                  />
                )}
                <span className="nav-label">{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="header-actions">
          <RecruiterToggle className="recruiter-switch-desktop" />
          <CommandPalette />
          <Button
            aria-label={`Switch to ${nextTheme} theme`}
            className="icon-button"
            onClick={() => setTheme(nextTheme)}
            size="icon"
            variant="ghost"
          >
            <Sun aria-hidden="true" className="theme-icon theme-icon-light" />
            <Moon aria-hidden="true" className="theme-icon theme-icon-dark" />
          </Button>
          <Button
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="mobile-menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            size="icon"
            variant="ghost"
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            animate={{ opacity: 1, y: 0 }}
            aria-label="Mobile navigation"
            className="mobile-nav"
            exit={{ opacity: 0, y: -8 }}
            id="mobile-navigation"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            {links.map(([label, href]) => (
              <Link
                aria-current={isActive(pathname, href) ? "page" : undefined}
                href={href}
                key={href}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ))}
            <RecruiterToggle />
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
