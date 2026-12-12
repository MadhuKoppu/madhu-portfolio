"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Command, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { trackEvent } from "@/components/analytics";

type SearchItem = { label: string; href: string; category: string };

const defaultItems: SearchItem[] = [
  { label: "Home", href: "/", category: "Pages" },
  { label: "About and experience", href: "/about", category: "Pages" },
  { label: "Projects", href: "/projects", category: "Pages" },
  { label: "Case studies", href: "/work", category: "Pages" },
  { label: "Learning notes", href: "/notes", category: "Pages" },
  { label: "Architecture", href: "/architecture", category: "Pages" },
  { label: "Recruiter mode", href: "/recruiter", category: "Pages" },
  { label: "Contact", href: "/contact", category: "Pages" },
  { label: "Ask MedhAI", href: "/chat", category: "Chat" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState(defaultItems);
  const [loadError, setLoadError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    trackEvent("palette_opened");
    let active = true;
    fetch("/api/search-index")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load search results.");
        return (await response.json()) as SearchItem[];
      })
      .then((results) => {
        if (active) setItems([...defaultItems, ...results]);
      })
      .catch(() => {
        if (active) {
          setItems(defaultItems);
          setLoadError("Live project and note results are unavailable right now.");
        }
      });
    return () => {
      active = false;
    };
  }, [open]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items
      .filter((item) => item.category !== "Chat")
      .filter((item) => item.label.toLowerCase().includes(needle));
  }, [items, query]);
  const results = [
    ...filtered,
    ...(query.trim()
      ? [
          {
            label: `Ask MedhAI: “${query.trim()}”`,
            href: `/chat?question=${encodeURIComponent(query.trim())}`,
            category: "Chat",
          },
        ]
      : []),
  ];

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && results[activeIndex]) {
      event.preventDefault();
      router.push(results[activeIndex].href);
      setOpen(false);
    }
  }

  return (
    <Dialog.Root
      onOpenChange={(value) => {
        setOpen(value);
        if (value) setLoadError("");
        else setQuery("");
      }}
      open={open}
    >
      <Dialog.Trigger asChild>
        <button className="palette-trigger" type="button" title="Open command palette">
          <Search aria-hidden="true" size={16} />
          <span className="palette-trigger-label">Search</span>
          <kbd aria-hidden="true">
            <Command size={11} /> K
          </kbd>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content aria-describedby={undefined} className="palette-dialog">
          <Dialog.Title className="sr-only">Search pages and projects</Dialog.Title>
          <div className="palette-search">
            <Search aria-hidden="true" size={18} />
            <input
              autoFocus
              aria-label="Search pages, projects, and notes"
              onKeyDown={handleSearchKeyDown}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search pages, projects, notes..."
              value={query}
            />
            <Dialog.Close aria-label="Close command palette" className="palette-close">
              <X size={17} />
            </Dialog.Close>
          </div>
          <div aria-label="Search results" className="palette-results" role="listbox">
            {results.map((item, index) => (
              <Link
                aria-selected={index === activeIndex}
                className={`palette-result ${index === activeIndex ? "palette-result-active" : ""}`}
                href={item.href}
                key={`${item.href}-${item.category}`}
                onClick={() => setOpen(false)}
                onMouseEnter={() => setActiveIndex(index)}
                role="option"
              >
                <span>{item.label}</span>
                <span className="palette-category">{item.category}</span>
              </Link>
            ))}
            {results.length === 0 && (
              <p className="palette-empty">No matching pages found.</p>
            )}
            {loadError && (
              <p className="palette-empty" role="status">
                {loadError}
              </p>
            )}
          </div>
          <p className="palette-hint">
            Type to filter · ↑ ↓ to navigate · Enter to open · Esc to close
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
