"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function CinematicStory() {
  useEffect(() => {
    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const skills = document.querySelector<HTMLElement>("#skills");
        const contact = document.querySelector<HTMLElement>("#contact");
        if (skills) {
          const paths = skills.querySelectorAll<SVGPathElement>(".skill-architecture-lines path");
          const nodes = skills.querySelectorAll<HTMLElement>(".skill-architecture-node");
          const particle = skills.querySelector<SVGCircleElement>(".skill-data-particle");
          gsap.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: .16, ease: "none", scrollTrigger: { trigger: ".skill-architecture", start: "top 88%", end: "bottom 50%", scrub: .5 } });
          gsap.fromTo(nodes, { y: 18, opacity: .55 }, { y: 0, opacity: 1, stagger: .13, ease: "none", scrollTrigger: { trigger: ".skill-architecture", start: "top 88%", end: "bottom 55%", scrub: .5 } });
          if (particle) gsap.fromTo(particle, { attr: { cx: 128 }, opacity: 0 }, { attr: { cx: 672 }, opacity: 1, ease: "none", scrollTrigger: { trigger: ".skill-architecture", start: "top 82%", end: "bottom 50%", scrub: .5 } });
        }
        if (contact) {
          const ending = contact.querySelector<HTMLElement>(".contact-ending");
          if (ending) gsap.fromTo(ending, { clipPath: "inset(0 100% 0 0)", y: 18 }, { clipPath: "inset(0 0% 0 0)", y: 0, ease: "none", scrollTrigger: { trigger: contact, start: "top 84%", end: "top 38%", scrub: .5 } });
        }
      });

      media.add("(min-width: 851px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".story-rail-progress", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "main", start: "top top", end: "bottom bottom", scrub: .4 } });
      });
    });
    return () => { media.revert(); context.revert(); };
  }, []);

  return <div className="story-rail" aria-hidden="true"><span className="story-rail-track"><i className="story-rail-progress" /></span><span className="story-rail-cursor" /></div>;
}
