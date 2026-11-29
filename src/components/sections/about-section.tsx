"use client";

import { motion, useReducedMotion } from "motion/react";

const panels = [
  { label: "01 / What I Build", title: "Scalable full-stack applications.", text: "Products that pair responsive interfaces with dependable services and data workflows." },
  { label: "02 / How I Work", title: "Clean code, secure APIs, thoughtful UX.", text: "A practical approach to implementation: clear components, deliberate APIs, and useful experiences." },
  { label: "03 / My Focus", title: "Systems that help teams move work forward.", text: "Enterprise systems, document management, and collaborative workflows built for real-world complexity." },
];

export function AboutSection({ onType: _onType }: { onType: () => void }) {
  const reduced = useReducedMotion();

  return <section id="about" className="about-story" aria-labelledby="about-title">
    <span className="story-thread" aria-hidden="true" />
    <div className="about-story-shell">
      <div className="about-story-copy">
        <h2 id="about-title" className="experience-title"><span>01.</span>{" // About Me"}</h2>
        <p className="about-story-lead">I&apos;m Vaishnavi Vedantha, a Software Engineer specializing in full-stack development across React, Node.js, Python, FastAPI, REST APIs, and databases.</p>
        <p>I build enterprise applications and practical digital products where interfaces, services, and data work together clearly. I care about reliable systems, useful workflows, and solving real-world problems with thoughtful engineering.</p>
      </div>
      <div className="about-story-panels">
        {panels.map((panel, index) => <motion.article key={panel.label} className="about-story-panel" initial={reduced ? { opacity: 1 } : undefined} whileHover={reduced ? undefined : { y: -4 }} transition={{ duration: .2 }} tabIndex={0}><span>{panel.label}</span><h3>{panel.title}</h3><p>{panel.text}</p><i aria-hidden="true">0{index + 1}</i></motion.article>)}
      </div>
    </div>
  </section>;
}
