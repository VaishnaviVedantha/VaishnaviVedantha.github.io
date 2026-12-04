"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Code2, CornerDownLeft, Search, X } from "lucide-react";
import { projects } from "@/data/projects";

type PaletteItem = {
  id: string;
  label: string;
  detail: string;
  group: "Sections" | "Projects" | "Quick actions";
  action: () => void;
  external?: boolean;
};

const sections = [
  { id: "home", label: "Home", detail: "Go to the introduction", keywords: "hero top" },
  { id: "about", label: "About", detail: "Go to About", keywords: "profile story" },
  { id: "skills", label: "Skills", detail: "Go to Skills and technologies", keywords: "tech stack" },
  { id: "experience", label: "Experience", detail: "Go to work experience", keywords: "career employment" },
  { id: "projects", label: "Projects", detail: "Browse all projects", keywords: "work portfolio" },
  { id: "contact", label: "Contact", detail: "Go to the contact form", keywords: "message email" },
];

const quickActions = [
  { id: "github", label: "GitHub", detail: "Open GitHub profile", href: "https://github.com/VaishnaviVedantha10" },
  { id: "linkedin", label: "LinkedIn", detail: "Open LinkedIn profile", href: "https://www.linkedin.com/in/vaishnavi-vedantha-a0b5a41b3/" },
];

function matches(query: string, ...values: string[]) {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const haystack = values.join(" ").toLocaleLowerCase();
  return terms.every((term) => haystack.includes(term));
}

export function CommandPalette({ open, onOpen, onClose, returnFocusRef }: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<PaletteItem[]>([]);
  const activeIndexRef = useRef(0);

  const items = useMemo<PaletteItem[]>(() => {
    const sectionItems = sections.filter((item) => matches(query, item.label, item.detail, item.keywords)).map((item) => ({
      id: `section:${item.id}`,
      label: item.label,
      detail: item.detail,
      group: "Sections" as const,
      action: () => { window.location.hash = item.id; },
    }));
    const projectItems = query.trim() ? projects.filter((project) => matches(query, project.name, project.summary, project.categories.join(" "), project.stack.join(" "))).map((project) => ({
      id: `project:${project.id}`,
      label: project.name,
      detail: project.stack.join(" · "),
      group: "Projects" as const,
      action: () => {
        window.dispatchEvent(new CustomEvent("portfolio:open-project", { detail: { id: project.id } }));
        window.location.hash = "projects";
      },
    })) : [];
    const actions = quickActions.filter((item) => matches(query, item.label, item.detail)).map((item) => ({
      id: `action:${item.id}`,
      label: item.label,
      detail: item.detail,
      group: "Quick actions" as const,
      external: true,
      action: () => { window.open(item.href, "_blank", "noopener,noreferrer"); },
    }));
    const contactAction = matches(query, "Contact", "Open contact section form") ? [{
      id: "action:contact",
      label: "Contact",
      detail: "Jump to the contact form",
      group: "Quick actions" as const,
      action: () => { window.location.hash = "contact"; },
    }] : [];
    return [...sectionItems, ...projectItems, ...actions, ...contactAction];
  }, [query]);

  const close = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }, [onClose]);

  useEffect(() => {
    itemsRef.current = items;
    activeIndexRef.current = activeIndex;
  }, [activeIndex, items]);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) close();
        else onOpen();
      }
      if (open && event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, [close, onOpen, open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const trigger = returnFocusRef.current;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    const onDialogKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const currentItems = itemsRef.current;
        if (currentItems.length) setActiveIndex((index) => event.key === "ArrowDown" ? (index + 1) % currentItems.length : (index - 1 + currentItems.length) % currentItems.length);
      } else if (event.key === "Enter" && event.target === inputRef.current) {
        const item = itemsRef.current[activeIndexRef.current];
        if (item) {
          event.preventDefault();
          item.action();
          close();
        }
      } else if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('input:not([disabled]), button:not([disabled]), [href]'));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    const dialog = dialogRef.current;
    dialog?.addEventListener("keydown", onDialogKeyDown);
    return () => {
      dialog?.removeEventListener("keydown", onDialogKeyDown);
      document.body.style.overflow = previousOverflow;
      (trigger || previousFocus)?.focus();
    };
  }, [close, open, returnFocusRef]);

  if (!open) return null;

  return <div className="command-palette-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div ref={dialogRef} className="command-palette" role="dialog" aria-modal="true" aria-labelledby="command-palette-title" aria-describedby="command-palette-help">
      <div className="command-palette-heading">
        <div><span className="command-palette-kicker">Portfolio navigation</span><h2 id="command-palette-title">Command palette</h2></div>
        <button type="button" className="command-palette-close" onClick={close} aria-label="Close command palette"><X size={18} /></button>
      </div>
      <label className="command-palette-search"><Search size={18} aria-hidden="true" /><span className="command-palette-sr-only">Search sections and projects</span><input ref={inputRef} type="search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="command-palette-results" aria-activedescendant={items[activeIndex] ? `command-option-${items[activeIndex].id}` : undefined} value={query} onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); }} placeholder="Search sections, projects, technologies..." autoComplete="off" /><kbd>ESC</kbd></label>
      <p id="command-palette-help" className="command-palette-help">Use ↑ ↓ to navigate · Enter to select</p>
      <div id="command-palette-results" className="command-palette-results" role="listbox" aria-label="Search results">
        {items.map((item, index) => <div className="command-palette-option-wrap" key={item.id}>
          {(index === 0 || items[index - 1].group !== item.group) && <p className="command-palette-group">{item.group}</p>}
          <button id={`command-option-${item.id}`} type="button" role="option" aria-selected={activeIndex === index} className={`command-palette-option${activeIndex === index ? " is-active" : ""}`} onMouseEnter={() => setActiveIndex(index)} onClick={() => { item.action(); close(); }}>
            <span className="command-palette-option-main">{item.group === "Quick actions" && item.id === "action:github" ? <Code2 size={16} aria-hidden="true" /> : null}<span><strong>{item.label}</strong><small>{item.detail}</small></span></span>
            {activeIndex === index ? <CornerDownLeft size={15} aria-hidden="true" /> : item.external ? <span className="command-palette-external" aria-hidden="true">↗</span> : null}
          </button>
        </div>)}
        {!items.length && <div className="command-palette-empty" role="status"><Search size={20} aria-hidden="true" /><strong>No matches found</strong><span>Try another section, project, or technology.</span></div>}
      </div>
      <div className="command-palette-footer" aria-hidden="true"><span><kbd><ArrowUp size={11} /><ArrowDown size={11} /></kbd> Navigate</span><span><kbd>↵</kbd> Select</span><span><kbd>ESC</kbd> Close</span></div>
    </div>
  </div>;
}
