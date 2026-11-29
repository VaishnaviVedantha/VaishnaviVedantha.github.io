"use client";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
const links = ["Home", "About", "Skills", "Experience", "Projects", "Contact"];
export function Navbar({ soundEnabled, onSoundChange, onSoundEnable, onReplayIntro }: { soundEnabled: boolean; onSoundChange: (enabled: boolean) => void; onSoundEnable: () => void; onReplayIntro: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => { onSoundChange(window.localStorage.getItem("portfolio-sound") === "true"); }, [onSoundChange]);
  function toggleSound() { const next = !soundEnabled; if (next) onSoundEnable(); onSoundChange(next); window.localStorage.setItem("portfolio-sound", String(next)); }
  return <header className="site-header"><nav className="navbar" aria-label="Main navigation"><a className="nav-logo" href="#home" onClick={() => setIsOpen(false)}><span>&gt;_</span> Vaishnavi</a><div className="nav-actions"><div className={`nav-links ${isOpen ? "is-open" : ""}`}>{links.map((link) => <a key={link} href={link === "Home" ? "#home" : `#${link.toLowerCase()}`} onClick={() => setIsOpen(false)}>{link}</a>)}</div><button className="replay-intro" type="button" onClick={onReplayIntro}>Replay</button><button className="sound-toggle" type="button" onClick={toggleSound} aria-label={soundEnabled ? "Mute typing sound" : "Enable typing sound"} aria-pressed={soundEnabled}>{soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}</button><button className="menu-toggle" type="button" onClick={() => setIsOpen((open) => !open)} aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={isOpen}>{isOpen ? <X size={21} /> : <Menu size={21} />}</button></div></nav></header>;
}
