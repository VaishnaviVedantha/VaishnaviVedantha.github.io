"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const lines = [
  "$ initializing portfolio...",
  "✓ Loading developer profile...",
  "✓ Welcome, visitor!",
];

type IntroTerminalGateProps = {
  active: boolean;
  replayKey: number;
  soundEnabled: boolean;
  soundPreferenceSaved: boolean;
  onEnableSound: () => Promise<boolean>;
  onStayMuted: () => void;
  onType: () => void;
  onComplete: () => void;
};

export function IntroTerminalGate({ active, replayKey, soundEnabled, soundPreferenceSaved, onEnableSound, onStayMuted, onType, onComplete }: IntroTerminalGateProps) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [displayedLines, setDisplayedLines] = useState(["$"]);
  const [soundBusy, setSoundBusy] = useState(false);
  const [soundMessage, setSoundMessage] = useState("");

  async function enableSound() {
    if (soundBusy || soundEnabled) return;
    setSoundBusy(true);
    setSoundMessage("");
    try {
      const enabled = await onEnableSound();
      setSoundMessage(enabled ? "Typing sound enabled." : "Sound could not start. You can try again.");
    } catch {
      setSoundMessage("Sound could not start. You can try again.");
    } finally {
      setSoundBusy(false);
    }
  }

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const timers = new Set<number>();
    const wait = (duration: number) => new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        resolve();
      }, duration);
      timers.add(timer);
    });

    async function play() {
      setVisible(true);
      if (reduced) {
        setDisplayedLines(lines);
        await wait(300);
      } else {
        for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
          const line = lines[lineIndex];
          for (let characterIndex = 1; characterIndex <= line.length; characterIndex += 1) {
            if (cancelled) return;
            setDisplayedLines((current) => [...current.slice(0, lineIndex), line.slice(0, characterIndex)]);
            onType();
            await wait(30);
          }
          if (lineIndex < lines.length - 1) await wait(120);
        }
        await wait(220);
      }
      if (!cancelled) setVisible(false);
    }

    void play();
    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, [active, onType, reduced, replayKey]);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div className="intro-screen" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.35 }}>
          <div className="intro-terminal">
            <div className="terminal-bar" aria-hidden="true"><i /> <i /> <i /><span>portfolio — zsh</span></div>
            <div className="intro-content">
              {displayedLines.map((line, index) => <p key={index}>{line}{index === displayedLines.length - 1 && <span className="cursor" aria-hidden="true" />}</p>)}
            </div>
            {active && <div className="intro-sound-controls" role="group" aria-label="Typing sound preference">
              <button type="button" className="intro-sound-enable" onClick={() => void enableSound()} disabled={soundBusy || soundEnabled} aria-pressed={soundEnabled}>
                {soundBusy ? "Enabling…" : soundEnabled ? "Sound Enabled" : "Enable Sound"}
              </button>
              <button type="button" className="intro-sound-muted" onClick={() => { onStayMuted(); setSoundMessage("Typing sound will stay muted."); }} disabled={soundBusy} aria-pressed={!soundEnabled}>
                Stay Muted
              </button>
              <button className="skip-intro" type="button" onClick={() => setVisible(false)}>Skip Intro</button>
              {soundPreferenceSaved && !soundEnabled && <span className="intro-sound-note">Previously enabled; muted until you choose.</span>}
              <span className="intro-sound-status" role="status" aria-live="polite">{soundMessage}</span>
            </div>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
