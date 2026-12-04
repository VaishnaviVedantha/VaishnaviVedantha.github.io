"use client";

import { useEffect, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function HeroAboutStory() {
  useIsomorphicLayoutEffect(() => {
    const hero = document.querySelector<HTMLElement>("#home");
    const about = document.querySelector<HTMLElement>("#about");
    if (!hero || !about) return;
    const editor = hero.querySelector<HTMLElement>(".code-editor");
    const build = hero.querySelector<HTMLElement>(".editor-build");
    const command = hero.querySelector<HTMLElement>(".editor-build-command");
    const progress = hero.querySelector<HTMLElement>(".editor-build-progress i");
    const success = hero.querySelector<HTMLElement>(".editor-build-success");
    const profile = hero.querySelector<HTMLElement>(".editor-profile");
    const copy = hero.querySelector<HTMLElement>(".hero-copy");
    if (!editor || !build || !command || !progress || !success || !profile || !copy) return;

    const media = gsap.matchMedia();
    const editorSequence = (desktop: boolean) => {
      const timeline = gsap.timeline({ scrollTrigger: {
        trigger: hero,
        start: desktop ? "top top" : "bottom 88%",
        end: desktop ? () => `+=${Math.round(window.innerHeight * .42)}` : "bottom 32%",
        // Never pin the React-owned #home section: ScrollTrigger pinning reparents it
        // into a spacer and conflicts with React when the intro is replayed.
        pin: false,
        scrub: .35,
        invalidateOnRefresh: true,
      } });
      timeline
        .to(editor, { x: desktop ? () => -Math.min(window.innerWidth * .085, 118) : 0, y: desktop ? -10 : 0, scale: desktop ? 1.14 : 1.025, ease: "none", duration: .22 }, 0)
        .fromTo(build, { autoAlpha: 0 }, { autoAlpha: 1, duration: .1 }, .12)
        .fromTo(command, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", duration: .18 }, .2)
        .fromTo(progress, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: .25 }, .37)
        .fromTo(success, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: .1 }, .63)
        .fromTo(profile, { autoAlpha: 0, clipPath: "inset(0 100% 0 0)" }, { autoAlpha: 1, clipPath: "inset(0 0% 0 0)", ease: "none", duration: .18 }, .76)
        .to(build, { autoAlpha: 0, duration: .17 }, .79);
      if (desktop) timeline.to(copy, { opacity: .78, duration: .2 }, .75);
    };

    media.add("(min-width: 851px) and (prefers-reduced-motion: no-preference)", () => editorSequence(true));
    media.add("(max-width: 850px) and (prefers-reduced-motion: no-preference)", () => editorSequence(false));
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const heading = about.querySelector<HTMLElement>("#about-title");
      const paragraphs = about.querySelectorAll<HTMLElement>(".about-story-copy p");
      const panels = about.querySelectorAll<HTMLElement>(".about-story-panel");
      const thread = about.querySelector<HTMLElement>(".story-thread");
      if (thread) gsap.fromTo(thread, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: about, start: "top 95%", end: "top 60%", scrub: true } });
      if (heading) gsap.fromTo(heading, { clipPath: "inset(0 100% 0 0)", y: 18 }, { clipPath: "inset(0 0% 0 0)", y: 0, ease: "none", scrollTrigger: { trigger: about, start: "top 90%", end: "top 52%", scrub: .35 } });
      if (paragraphs.length) gsap.fromTo(paragraphs, { clipPath: "inset(0 100% 0 0)", y: 12 }, { clipPath: "inset(0 0% 0 0)", y: 0, stagger: .16, ease: "none", scrollTrigger: { trigger: about, start: "top 78%", end: "top 25%", scrub: .4 } });
      if (panels.length) gsap.fromTo(panels, { y: 24, opacity: .55 }, { y: 0, opacity: 1, stagger: .14, ease: "none", scrollTrigger: { trigger: panels[0], start: "top 86%", end: "bottom 72%", scrub: .4 } });
    });

    let mounted = true;
    document.fonts.ready.then(() => { if (mounted) ScrollTrigger.refresh(); });
    return () => { mounted = false; media.revert(); };
  }, []);

  return null;
}
