"use client";

import { Atom, Braces, CircleUserRound, Container, Cylinder, Database, FileCode2, GitBranch, Palette, Route, Server, TerminalSquare, Zap } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { skillCategories, skills, type Skill, type SkillCategory } from "@/data/skills";
import { SkillArchitecture } from "@/components/sections/skill-architecture";

const icons = { atom: Atom, braces: Braces, file: FileCode2, palette: Palette, server: Server, route: Route, python: TerminalSquare, zap: Zap, database: Database, cylinder: Cylinder, git: GitBranch, github: CircleUserRound, container: Container };

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });
  const reduced = useReducedMotion();
  const [category, setCategory] = useState<SkillCategory>("All");
  const visibleSkills = useMemo(() => skills.filter((skill) => category === "All" || skill.category === category), [category]);
  return <section ref={sectionRef} id="skills" className="skills-section" aria-labelledby="skills-title"><div className="skills-shell"><motion.div className="skills-heading" initial={{ opacity: 0, y: reduced ? 0 : 18 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: reduced ? 0 : .5 }}><h2 id="skills-title"><span>02.</span>{" // Tech Stack"}</h2><p>A focused toolkit for building from the interface to the infrastructure.</p></motion.div><SkillArchitecture /><div className="skill-filters" aria-label="Filter skills by category">{skillCategories.map((item) => <button key={item} type="button" className={category === item ? "is-active" : ""} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div><motion.div className="skills-grid" layout><AnimatePresence mode="popLayout">{visibleSkills.map((skill, index) => <SkillCard key={skill.name} skill={skill} index={index} inView={inView} reduced={Boolean(reduced)} />)}</AnimatePresence></motion.div></div></section>;
}

function SkillCard({ skill, index, inView, reduced }: { skill: Skill; index: number; inView: boolean; reduced: boolean }) {
  const Icon = icons[skill.icon];
  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduced) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--tilt-x", `${((event.clientY - bounds.top) / bounds.height - .5) * -5}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${((event.clientX - bounds.left) / bounds.width - .5) * 5}deg`);
  }
  function resetTilt(event: React.PointerEvent<HTMLDivElement>) { event.currentTarget.style.setProperty("--tilt-x", "0deg"); event.currentTarget.style.setProperty("--tilt-y", "0deg"); }
  return <motion.div className="skill-card" layout initial={{ opacity: 0, y: reduced ? 0 : 18 }} animate={inView ? { opacity: 1, y: 0 } : {}} exit={{ opacity: 0, scale: .94 }} transition={{ duration: reduced ? 0 : .35, delay: reduced ? 0 : index * .045 }} onPointerMove={handlePointerMove} onPointerLeave={resetTilt} tabIndex={0} aria-label={`${skill.name}, ${skill.category}`}><Icon aria-hidden="true" size={28} strokeWidth={1.6} /><span>{skill.name}</span><small>{skill.category}</small></motion.div>;
}
