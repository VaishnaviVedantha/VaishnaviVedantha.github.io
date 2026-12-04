"use client";
import { Menu, Search, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandPalette } from "@/components/layout/command-palette";
const links = ["Home", "About", "Skills", "Experience", "Projects", "Contact"];
const sectionIds = ["home", "about", "skills", "experience", "projects", "contact"];
export function Navbar({ soundEnabled, soundPreferenceSaved, onSoundToggle, onReplayIntro }: { soundEnabled: boolean; soundPreferenceSaved: boolean; onSoundToggle: () => void; onReplayIntro: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteTriggerRef = useRef<HTMLButtonElement>(null);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const soundLabel = soundEnabled ? "Mute typing sound" : soundPreferenceSaved ? "Restore saved typing sound" : "Enable typing sound";

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter((section): section is HTMLElement => section !== null);
    if (!sections.length) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-18% 0px -62% 0px", threshold: [0, .15, .35, .6] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return <header className="site-header"><nav className="navbar" aria-label="Main navigation"><a className="nav-logo" href="#home" onClick={() => setIsOpen(false)}><span>&gt;_</span> Vaishnavi</a><div className="nav-actions"><div className={`nav-links ${isOpen ? "is-open" : ""}`}>{links.map((link, index) => { const href = `#${sectionIds[index]}`; return <a key={link} href={href} aria-current={activeSection === sectionIds[index] ? "location" : undefined} onClick={() => setIsOpen(false)}>{link}</a>; })}</div><button className="replay-intro" type="button" onClick={onReplayIntro}>Replay</button><button ref={paletteTriggerRef} className="command-toggle" type="button" onClick={openPalette} aria-label="Search portfolio" aria-keyshortcuts="Control+K Meta+K" title="Search (Ctrl+K)" aria-haspopup="dialog" aria-expanded={paletteOpen}><Search size={17} aria-hidden="true" /></button><button className="sound-toggle" type="button" onClick={onSoundToggle} aria-label={soundLabel} aria-pressed={soundEnabled} title={soundLabel}>{soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}</button><button className="menu-toggle" type="button" onClick={() => setIsOpen((open) => !open)} aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={isOpen}>{isOpen ? <X size={21} /> : <Menu size={21} />}</button></div></nav><CommandPalette open={paletteOpen} onOpen={openPalette} onClose={closePalette} returnFocusRef={paletteTriggerRef} /></header>;
}
