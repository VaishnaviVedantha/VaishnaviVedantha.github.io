"use client";

import { ChevronDown, GitCommitHorizontal } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { experience } from "@/data/experience";

gsap.registerPlugin(ScrollTrigger);

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState<number | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      const line = section.querySelector<HTMLElement>(".timeline-line");
      const items = gsap.utils.toArray<HTMLElement>(".experience-item");
      if (line) gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".experience-timeline", start: "top 78%", end: "bottom 52%", scrub: true } });
      media.add("(min-width: 851px)", () => {
        items.forEach((item, index) => ScrollTrigger.create({ trigger: item, start: "top 55%", end: "bottom 40%", onEnter: () => setActive(index), onEnterBack: () => setActive(index) }));
      });
    }, section);
    return () => { media.revert(); context.revert(); };
  }, [reduced]);

  const current = experience[active];
  return <section ref={sectionRef} id="experience" className="experience-section" aria-labelledby="experience-title">
    <div className="experience-shell">
      <h2 id="experience-title" className="experience-title"><span>03.</span>{" // Experience"}</h2>
      <div className="experience-layout">
        <div className="experience-timeline">
          <div className="timeline-line" aria-hidden="true" />
          <ol>{experience.map((item, index) => {
            const open = expanded === index;
            return <li key={item.company} className={`experience-item ${active === index ? "is-active" : ""}`}>
              <div className="commit-node" aria-hidden="true"><GitCommitHorizontal size={24} /></div>
              <article className={open ? "experience-card is-open" : "experience-card"}>
                <button className="experience-toggle" type="button" onClick={() => { setActive(index); setExpanded(open ? null : index); }} aria-expanded={open} aria-controls={`experience-details-${index}`}>
                  <span><small>commit / {String(index + 1).padStart(2, "0")}</small><h3>{item.company}</h3><p>{item.role}</p></span><ChevronDown className="experience-chevron" size={20} aria-hidden="true" />
                </button>
                <p className="experience-summary">{item.summary}</p>
                <motion.div id={`experience-details-${index}`} className="experience-details" initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={{ duration: reduced ? 0 : .24 }} aria-hidden={!open}>
                  <ul>{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                  <div className="experience-tags">{item.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
                </motion.div>
              </article>
            </li>;
          })}</ol>
        </div>
        <aside className="experience-focus" aria-label="Selected experience details">
          <span className="experience-focus-label">active commit / {String(active + 1).padStart(2, "0")}</span>
          <h3>{current.company}</h3><p className="experience-focus-role">{current.role}</p>
          <p>{current.summary}</p>
          <ul>{current.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
          <div className="experience-tags">{current.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
        </aside>
      </div>
    </div>
  </section>;
}
