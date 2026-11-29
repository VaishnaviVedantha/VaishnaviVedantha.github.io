"use client";

import { useCallback, useEffect, useState } from "react";
import { Hero } from "@/components/sections/hero";
import { AboutSection } from "@/components/sections/about-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { ContactSection } from "@/components/sections/contact-section";
import { IntroTerminalGate } from "@/components/animations/intro-terminal-gate";
import { HeroAboutStory } from "@/components/animations/hero-about-story";
import { CinematicStory } from "@/components/animations/cinematic-story";
import { Navbar } from "@/components/layout/navbar";
import { useTypingSound } from "@/hooks/use-typing-sound";
import { PublicTracker } from "@/components/analytics/public-tracker";

export default function Home() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const typingSound = useTypingSound(soundEnabled);
  const [introState, setIntroState] = useState<"checking" | "playing" | "complete">("checking");
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const shouldPlay = process.env.NODE_ENV === "development" || window.sessionStorage.getItem("portfolio-intro-seen") !== "true";
    if (shouldPlay && process.env.NODE_ENV !== "development") window.sessionStorage.setItem("portfolio-intro-seen", "true");
    setIntroState(shouldPlay ? "playing" : "complete");
  }, []);

  useEffect(() => {
    if (introState !== "playing") return;
    const timeout = window.setTimeout(() => setIntroState("complete"), 6000);
    return () => window.clearTimeout(timeout);
  }, [introState]);

  const replayIntro = useCallback(() => {
    setReplayKey((key) => key + 1);
    setIntroState("playing");
  }, []);

  return <main>{introState === "complete" && <><Navbar soundEnabled={soundEnabled} onSoundChange={setSoundEnabled} onSoundEnable={typingSound.unlock} onReplayIntro={replayIntro} /><Hero onType={typingSound.play} /><AboutSection onType={typingSound.play} /><HeroAboutStory /><SkillsSection /><ExperienceSection /><ProjectsSection /><ContactSection onType={typingSound.play} /><CinematicStory />{process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true" && <PublicTracker />}</>}{introState !== "complete" && <IntroTerminalGate active={introState === "playing"} replayKey={replayKey} onType={typingSound.play} onComplete={() => setIntroState("complete")} />}</main>;
}
