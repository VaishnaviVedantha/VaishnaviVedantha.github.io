"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, ExternalLink, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projectFilters, projects, type Project, type ProjectFilter } from "@/data/projects";

gsap.registerPlugin(ScrollTrigger);

function PreviewArtwork({ type }: { type: Project["preview"] }) {
  if (type === "compliance") return <div className="preview-art preview-art-trace"><span className="trace-link trace-link-one" /><span className="trace-link trace-link-two" /><i /><i /><i /><i /><i /></div>;
  if (type === "collaboration") return <div className="preview-art preview-art-board"><span><i /><i /></span><span><i /><i /><i /></span><span><i /></span><b>•••</b></div>;
  if (type === "attendance") return <div className="preview-art preview-art-attendance"><div className="qr-code">{Array.from({ length: 25 }, (_, index) => <i key={index} />)}</div><span /><span /><span /></div>;
  if (type === "recruitment") return <div className="preview-art preview-art-workflow"><i>01</i><span /><i>02</i><span /><i>03</i></div>;
  if (type === "network" || type === "monitoring") return <div className="preview-art preview-art-network"><i /><span /><i /><span /><i /><b>online</b></div>;
  if (type === "automation") return <div className="preview-art preview-art-automation"><i>in</i><span>→</span><i>bot</i><span>→</span><i>out</i></div>;
  if (type === "delivery") return <div className="preview-art preview-art-delivery"><span>▣</span><i /><i /><b>→</b></div>;
  if (type === "cinema") return <div className="preview-art preview-art-cinema">{Array.from({ length: 15 }, (_, index) => <i key={index} className={index === 7 ? "is-selected" : ""} />)}</div>;
  if (type === "commerce") return <div className="preview-art preview-art-commerce"><i /><i /><span>shop</span></div>;
  return <div className="preview-art preview-art-portfolio"><span>&lt;/&gt;</span><i /><i /><i /></div>;
}

function FeaturedArtwork({ type }: { type: Project["preview"] }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !sceneRef.current) return;
    const scene = sceneRef.current;
    const context = gsap.context(() => {
      const trigger = { trigger: scene, start: "top 88%", end: "top 42%", scrub: .5 };
      if (type === "compliance") gsap.fromTo(".cinematic-path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: trigger });
      if (type === "collaboration") gsap.fromTo(".board-lanes i, .board-tools span", { y: 14, opacity: .3 }, { y: 0, opacity: 1, stagger: .08, ease: "none", scrollTrigger: trigger });
      if (type === "attendance") gsap.fromTo(".cinematic-scan", { yPercent: 0 }, { yPercent: 500, ease: "none", scrollTrigger: trigger });
      if (type === "recruitment") gsap.fromTo(".recruitment-flow > *", { opacity: .35, y: 10 }, { opacity: 1, y: 0, stagger: .13, ease: "none", scrollTrigger: trigger });
    }, scene);
    return () => context.revert();
  }, [reduced, type]);

  if (type === "compliance") return <div ref={sceneRef} className="cinematic-workspace cinematic-trace"><span className="scene-label">conceptual traceability workspace</span><svg viewBox="0 0 800 220" aria-hidden="true"><path className="cinematic-path" pathLength="1" d="M195 110 H320 M450 110 H575" /><rect x="35" y="58" width="160" height="104" rx="10" /><rect x="320" y="58" width="130" height="104" rx="10" /><rect x="575" y="58" width="190" height="104" rx="10" /><text x="55" y="95">01 / requirement</text><text x="340" y="95">02 / design</text><text x="595" y="95">03 / verification</text><text className="scene-subtext" x="55" y="128">linked record</text><text className="scene-subtext" x="340" y="128">document</text><text className="scene-subtext" x="595" y="128">compliance check</text></svg></div>;
  if (type === "collaboration") return <div ref={sceneRef} className="cinematic-workspace cinematic-board"><span className="scene-label">conceptual collaboration dashboard</span><div className="board-lanes"><div><b>To do</b><i>Plan workflow</i><i>Draft document</i></div><div><b>In progress</b><i>Build interface</i><i>Review API</i></div><div><b>Done</b><i>Share update</i></div></div><div className="board-tools"><span>▥ Timeline</span><span>▣ Documents</span><span>◉ Chat</span></div></div>;
  if (type === "attendance") return <div ref={sceneRef} className="cinematic-workspace cinematic-attendance"><span className="scene-label">QR attendance flow</span><div className="cinematic-qr">{Array.from({ length: 49 }, (_, index) => <i key={index} />)}<span className="cinematic-scan" /></div><div className="attendance-bars"><span>scan received</span><i /><i /><i /></div></div>;
  return <div ref={sceneRef} className="cinematic-workspace cinematic-recruitment"><span className="scene-label">application workflow</span><div className="recruitment-flow"><span>Applicant</span><i /><span>Reviewer</span><i /><span>Administrator</span></div></div>;
}

function ProjectPreview({ project }: { project: Project }) {
  if (["compliance", "collaboration", "attendance", "recruitment"].includes(project.preview)) return <div className={`project-preview cinematic-preview project-preview-${project.preview}`} aria-hidden="true"><FeaturedArtwork type={project.preview} /></div>;
  return <div className={`project-preview project-preview-${project.preview}`} aria-hidden="true"><span className="preview-orbit preview-orbit-one" /><span className="preview-orbit preview-orbit-two" /><div className="preview-window"><span className="preview-dots"><i /><i /><i /></span><span className="preview-code">{project.preview === "network" || project.preview === "monitoring" ? "status: online" : "./build"}</span></div><PreviewArtwork type={project.preview} /><span className="preview-label">{project.name.split(" — ")[0]}</span></div>;
}

function TagList({ items }: { items: string[] }) {
  return <div className="project-tags">{items.map((item) => <span key={item}>{item}</span>)}</div>;
}

export function ProjectsSection() {
  const [filter, setFilter] = useState<ProjectFilter>("Featured");
  const [selected, setSelected] = useState<Project | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.12 });
  const reduceMotion = useReducedMotion();
  const visibleProjects = useMemo(() => projects.filter((project) => filter === "All" || (filter === "Featured" ? project.featured : project.categories.includes(filter))), [filter]);

  useEffect(() => {
    const openProject = (event: Event) => {
      const projectId = (event as CustomEvent<{ id?: string }>).detail?.id;
      const project = projects.find((item) => item.id === projectId);
      if (!project) return;
      openerRef.current = document.querySelector<HTMLButtonElement>(".command-toggle");
      setFilter("All");
      setSelected(project);
    };
    window.addEventListener("portfolio:open-project", openProject);
    return () => window.removeEventListener("portfolio:open-project", openProject);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
      if (event.key !== "Tab" || !modalRef.current) return;
      const focusable = Array.from(modalRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"));
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable[focusable.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) { event.preventDefault(); focusable[0].focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    closeButtonRef.current?.focus();
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = previousOverflow; openerRef.current?.focus(); };
  }, [selected]);


  return (
    <section ref={sectionRef} id="projects" className="projects-section" aria-labelledby="projects-heading">
      <div className="projects-shell">
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.45 }}>
          <h2 id="projects-heading" className="experience-title projects-title"><span>04.</span>{" // Projects"}</h2>
          <p className="projects-intro">A selection of professional contributions, academic work, infrastructure operations, and personal projects.</p>
        </motion.div>

        <div className="project-filters" role="tablist" aria-label="Project filters">
          {projectFilters.map((item) => <button key={item} type="button" role="tab" aria-selected={filter === item} className={filter === item ? "is-active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
        </div>

        <motion.div layout className="projects-grid">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, index) => (
              <motion.article layout key={project.id} data-project-id={project.id} className={`experience-card project-card ${project.id === "getdo" || project.id === "taskgor" ? "project-spotlight" : ""}`} initial={reduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }} transition={{ duration: 0.32, delay: reduceMotion ? 0 : Math.min(index * 0.045, 0.2) }}>
                <ProjectPreview project={project} />
                <div className="project-card-content">
                  <div className="project-card-meta"><span>{project.categories[0]}</span>{project.featured && <span className="featured-tag">Featured</span>}</div>
                  <h3>{project.name}</h3>
                  <p>{project.summary}</p>
                  <TagList items={project.stack.slice(0, 4)} />
                  <div className="project-actions">
                    <button type="button" className="project-details" onClick={(event) => { openerRef.current = event.currentTarget; setSelected(project); }}>View details <ArrowUpRight size={15} aria-hidden="true" /></button>
                    {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.name} on GitHub`}>GitHub <ExternalLink size={14} aria-hidden="true" /></a>}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {selected && <motion.div className="project-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => setSelected(null)}>
          <motion.div ref={modalRef} className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title" initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? undefined : { opacity: 0, y: 12 }} transition={{ duration: 0.2 }} onMouseDown={(event) => event.stopPropagation()}>
            <div className="project-modal-header">
              <div><span>{selected.categories[0]} project</span><h3 id="project-modal-title">{selected.name}</h3></div>
              <button ref={closeButtonRef} type="button" onClick={() => setSelected(null)} aria-label="Close project details"><X size={20} /></button>
            </div>
            <div className="project-modal-scroll">
              <p className="project-overview">{selected.overview}</p>
              <div className="project-modal-columns">
                <div><h4>Contributions</h4><ul>{selected.contributions.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><h4>Features</h4><ul>{selected.features.map((item) => <li key={item}>{item}</li>)}</ul></div>
              </div>
              <div className="project-detail-group"><h4>Full stack</h4><TagList items={selected.stack} /></div>
              <div className="project-detail-group"><h4>Key focus areas</h4><TagList items={selected.focus} /></div>
              {selected.githubUrl && <a className="modal-github" href={selected.githubUrl} target="_blank" rel="noreferrer">View verified GitHub repository <ExternalLink size={15} aria-hidden="true" /></a>}
            </div>
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </section>
  );
}
