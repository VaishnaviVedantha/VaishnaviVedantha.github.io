"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const roles = ["Full-Stack Developer", "Software Engineer", "React Developer"];

export function Hero({ onType }: { onType: () => void }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const role = roles[index];
    const timer = window.setTimeout(() => {
      if (text === role) { setDeleting(true); return; }
      if (deleting && !text) { setDeleting(false); setIndex((value) => (value + 1) % roles.length); return; }
      setText((value) => deleting ? value.slice(0, -1) : role.slice(0, value.length + 1));
      onType();
    }, text === role ? 1500 : deleting ? 42 : 78);
    return () => window.clearTimeout(timer);
  }, [deleting, index, onType, reduced, text]);

  const visibleRole = reduced ? roles[index] : text;

  return <section id="home" className="hero" aria-labelledby="hero-title">
    <div className="hero-grid" aria-hidden="true" />
    <div className="hero-content">
      <motion.div className="hero-copy" initial={{ opacity: 0, y: reduced ? 0 : 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .6, delay: reduced ? 0 : .2 }}>
        <p className="eyebrow"><span>~/portfolio</span> $ whoami</p>
        <h1 id="hero-title">Hi, I&apos;m <em>Vaishnavi Vedantha</em></h1>
        <div className="role-line" aria-label={`Role: ${visibleRole}`}><span className="role-prefix">&gt;</span> {visibleRole}<span className="cursor" aria-hidden="true" /></div>
        <p className="hero-description">I build thoughtful, reliable digital experiences where clean engineering meets a sharp eye for detail.</p>
        <div className="hero-actions"><a className="button button-primary" href="#projects">View Projects <ArrowUpRight size={17} /></a><a className="button button-secondary" href="#contact">Contact Me</a></div>
      </motion.div>
      <TerminalIllustration reduced={Boolean(reduced)} />
    </div>
    <a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={16} /></a>
  </section>;
}

function TerminalIllustration({ reduced }: { reduced: boolean }) {
  return <motion.div className="editor-wrap" initial={{ opacity: 0, scale: reduced ? 1 : .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduced ? 0 : .7, delay: reduced ? 0 : .35 }}>
    <div className="orbit orbit-one" aria-hidden="true" /><div className="orbit orbit-two" aria-hidden="true" />
    <div className="code-editor">
      <div className="editor-top"><span><i /> <i /> <i /></span><span>vaishnavi.tsx</span><span>⌘</span></div>
      <div className="editor-body" aria-label="Decorative developer profile code"><div className="line-numbers">1<br />2<br />3<br />4<br />5<br />6<br />7<br />8</div><pre><code><span className="code-purple">const</span> developer = {"{"}{"\n"}  name: <span className="code-lime">&quot;Vaishnavi Vedantha&quot;</span>,{"\n"}  role: <span className="code-lime">&quot;Software Engineer&quot;</span>,{"\n"}  focus: [<span className="code-lime">&quot;full-stack&quot;</span>, <span className="code-lime">&quot;REST APIs&quot;</span>],{"\n"}{"}"};{"\n\n"}<span className="code-purple">export default</span> developer;</code></pre></div>
      <div className="editor-build" aria-hidden="true"><code className="editor-build-command">$ npm run build</code><span className="editor-build-progress"><i /></span><code className="editor-build-success">✓ Build successful</code></div>
      <div className="editor-profile" aria-hidden="true"><small>developer profile / ready</small><strong>Vaishnavi Vedantha</strong><span>Software Engineer</span><p>Full-stack development · REST APIs · Databases</p></div>
      <div className="editor-status"><span>main</span><span>TypeScript</span></div>
    </div>
    <div className="floating-tag tag-react">&lt;/&gt; React</div><div className="floating-tag tag-status"><b /> available for ideas</div>
  </motion.div>;
}
