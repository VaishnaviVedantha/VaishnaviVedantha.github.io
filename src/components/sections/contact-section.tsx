"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUp, Check, Code2, Copy, ExternalLink, Mail, Send, UserRound } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";

const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
const web3FormsAccessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;

const terminalLines = ["$ ./connect --with vaishnavi", "✓ Opening a new conversation...", "✓ Thanks for stopping by."];

function ContactTerminal({ onType }: { onType: () => void }) {
  const [lines, setLines] = useState<string[]>([terminalLines[0].slice(0, 1)]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    let cancelled = false;
    let lineIndex = 0;
    let characterIndex = 1;
    const type = () => {
      if (cancelled) return;
      const source = terminalLines[lineIndex];
      setLines((current) => {
        const next = [...current];
        next[lineIndex] = source.slice(0, characterIndex);
        return next;
      });
      onType();
      characterIndex += 1;
      if (characterIndex <= source.length) { timer = window.setTimeout(type, 32); return; }
      lineIndex += 1;
      characterIndex = 1;
      if (lineIndex < terminalLines.length) {
        setLines((current) => [...current, ""]);
        timer = window.setTimeout(type, 210);
      }
    };
    let timer = window.setTimeout(type, 360);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [onType, reduceMotion]);

  return <div className="experience-card contact-terminal" aria-label="Terminal welcome message">
    <div className="contact-terminal-bar"><span><i /><i /><i /></span><code>connection.sh</code></div>
    <div className="contact-terminal-body">{(reduceMotion ? terminalLines : lines).map((line, index) => <p key={`${index}-${line}`}>{line}{!reduceMotion && index === lines.length - 1 && <span className="terminal-cursor" aria-hidden="true">▋</span>}</p>)}</div>
  </div>;
}

export function ContactSection({ onType }: { onType: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.18 });
  const reduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [formStatus, setFormStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [formMessage, setFormMessage] = useState("");
  const socialLinks = [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/vaishnavi-vedantha-a0b5a41b3/", icon: UserRound },
    { label: "GitHub", href: "https://github.com/VaishnaviVedantha10?tab=repositories", icon: Code2 },
    ...(contactEmail ? [{ label: "Email", href: `mailto:${contactEmail}`, icon: Mail }] : []),
  ];

  const copyEmail = async () => {
    if (!contactEmail) return;
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch { setFormStatus("error"); setFormMessage("Unable to copy the email address. Please use the email link instead."); }
  };

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const senderEmail = String(form.get("email") || "").trim();
    const message = String(form.get("message") || "").trim();
    const botcheck = String(form.get("botcheck") || "");
    if (!name || !senderEmail || !message) { setFormStatus("error"); setFormMessage("Please complete all fields before sending your message."); return; }
    if (!/^\S+@\S+\.\S+$/.test(senderEmail)) { setFormStatus("error"); setFormMessage("Enter a valid email address so a reply can reach you."); return; }
    if (!web3FormsAccessKey) { setFormStatus("error"); setFormMessage("The contact form is not configured yet. Please try again later."); return; }
    if (botcheck) { setFormStatus("error"); setFormMessage("Your submission could not be processed. Please try again."); return; }
    setFormStatus("loading");
    setFormMessage("");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: web3FormsAccessKey, subject: "New Portfolio Contact", name, email: senderEmail, replyto: senderEmail, message, botcheck: false }),
      });
      const data: { success?: boolean; message?: string } = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.message || "The message could not be sent. Please try again.");
      formRef.current?.reset();
      setFormStatus("success");
      setFormMessage("Message sent successfully. Thank you for reaching out.");
      window.dispatchEvent(new Event("portfolio:contact-success"));
    } catch (error) {
      setFormStatus("error");
      setFormMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  };

  return <>
    <section ref={sectionRef} id="contact" className="contact-section" aria-labelledby="contact-heading">
      <div className="contact-shell">
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.45 }}>
          <h2 id="contact-heading" className="experience-title contact-title"><span>05.</span>{" // Let's Connect"}</h2>
        </motion.div>
        <p className="contact-ending">From code to creation. <span>Let&apos;s build what&apos;s next.</span></p>
        <div className="contact-grid">
          <motion.div initial={reduceMotion ? false : { opacity: 0, x: -18 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.08 }}>
            <ContactTerminal onType={onType} />
            <p className="contact-copy">Have a role, collaboration, or technical conversation in mind? I&apos;d be glad to connect.</p>
            <div className="contact-socials" aria-label="Social links">{socialLinks.map(({ label, href, icon: Icon }) => <a key={label} href={href} target={label === "Email" ? undefined : "_blank"} rel={label === "Email" ? undefined : "noreferrer"} aria-label={`Open ${label}`}><Icon size={18} aria-hidden="true" /><span>{label}</span><ExternalLink size={13} aria-hidden="true" /></a>)}</div>
            {contactEmail && <button type="button" className="copy-email" onClick={copyEmail} aria-live="polite">{copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? "Email copied" : "Copy email address"}</button>}
          </motion.div>
          <motion.form ref={formRef} className="experience-card contact-form-card" noValidate onSubmit={sendMessage} initial={reduceMotion ? false : { opacity: 0, x: 18 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : 0.14 }}>
            <label htmlFor="contact-name">Name<input id="contact-name" name="name" autoComplete="name" required onChange={() => formStatus !== "loading" && setFormStatus("idle")} /></label>
            <label htmlFor="contact-email">Email<input id="contact-email" name="email" type="email" autoComplete="email" required onChange={() => formStatus !== "loading" && setFormStatus("idle")} /></label>
            <label htmlFor="contact-message">Message<textarea id="contact-message" name="message" rows={6} required onChange={() => formStatus !== "loading" && setFormStatus("idle")} /></label>
            <label className="contact-honeypot" aria-hidden="true">Leave this field empty<input name="botcheck" tabIndex={-1} autoComplete="off" /></label>
            {formStatus !== "idle" && <motion.p className={`contact-form-status is-${formStatus}`} role={formStatus === "error" ? "alert" : "status"} aria-live="polite" initial={formStatus === "success" && !reduceMotion ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }}>{formStatus === "loading" ? "Sending message…" : formMessage}</motion.p>}
            <button type="submit" className="contact-send" disabled={formStatus === "loading"}>{formStatus === "loading" ? "Sending…" : "Send message"} <Send size={16} aria-hidden="true" /></button>
            <p className="mailto-note">Messages are delivered securely through Web3Forms.</p>
          </motion.form>
        </div>
      </div>
    </section>
    <footer className="site-footer">
      <div><a href="#home" className="footer-mark" aria-label="Back to home">&gt;_ Vaishnavi</a><p>© {new Date().getFullYear()} Vaishnavi Vedantha.</p></div>
      <div className="footer-links">{socialLinks.map(({ label, href, icon: Icon }) => <a key={label} href={href} target={label === "Email" ? undefined : "_blank"} rel={label === "Email" ? undefined : "noreferrer"} aria-label={`Open ${label}`}><Icon size={17} aria-hidden="true" /></a>)}<a href="#home" aria-label="Back to top"><ArrowUp size={17} aria-hidden="true" /></a></div>
    </footer>
  </>;
}
