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
  const typingSound = useTypingSound();
  const [introState, setIntroState] = useState<"checking" | "playing" | "complete">("checking");
  const [replayKey, setReplayKey] = useState(0);
  const [hasEnteredPortfolio, setHasEnteredPortfolio] = useState(false);

  const completeIntro = useCallback(() => {
    setHasEnteredPortfolio(true);
    setIntroState("complete");
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const shouldPlay = process.env.NODE_ENV === "development" || window.sessionStorage.getItem("portfolio-intro-seen") !== "true";
      if (shouldPlay && process.env.NODE_ENV !== "development") window.sessionStorage.setItem("portfolio-intro-seen", "true");
      if (!shouldPlay) setHasEnteredPortfolio(true);
      setIntroState(shouldPlay ? "playing" : "complete");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (introState !== "playing") return;
    const timeout = window.setTimeout(completeIntro, 6000);
    return () => window.clearTimeout(timeout);
  }, [completeIntro, introState]);

  const replayIntro = useCallback(() => {
    setReplayKey((key) => key + 1);
    setIntroState("playing");
  }, []);

  const soundEnabled = typingSound.enabled;
  const muteSound = typingSound.mute;
  const enableSound = typingSound.enable;
  const toggleSound = useCallback(() => {
    if (soundEnabled) muteSound();
    else void enableSound();
  }, [enableSound, muteSound, soundEnabled]);

  return <main>
    {hasEnteredPortfolio && <div className={`portfolio-content${introState === "complete" ? "" : " is-intro-active"}`} aria-hidden={introState !== "complete"} inert={introState !== "complete"}>
      <Navbar soundEnabled={typingSound.enabled} soundPreferenceSaved={typingSound.savedPreference} onSoundToggle={toggleSound} onReplayIntro={replayIntro} />
      <Hero onType={typingSound.play} />
      <AboutSection onType={typingSound.play} />
      <HeroAboutStory />
      <SkillsSection />
      <ExperienceSection />
      <ProjectsSection />
      <ContactSection onType={typingSound.play} />
      <CinematicStory />
      {process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true" && <PublicTracker />}
    </div>}
    {introState !== "complete" && <IntroTerminalGate active={introState === "playing"} replayKey={replayKey} soundEnabled={typingSound.enabled} soundPreferenceSaved={typingSound.savedPreference} onEnableSound={typingSound.enable} onStayMuted={typingSound.mute} onType={typingSound.play} onComplete={completeIntro} />}
  </main>;
}
