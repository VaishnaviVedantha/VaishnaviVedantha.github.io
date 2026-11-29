"use client";

import { useState } from "react";

const nodes = [
  { name: "React", detail: "interface", id: "react" },
  { name: "FastAPI", detail: "services", id: "fastapi" },
  { name: "PostgreSQL", detail: "data", id: "postgres" },
  { name: "MinIO", detail: "documents", id: "minio" },
];

export function SkillArchitecture() {
  const [active, setActive] = useState("react");
  return <div className="skill-architecture" aria-label="Example full-stack architecture">
    <p className="skill-architecture-label">interface <span>→</span> services <span>→</span> data <span>→</span> storage</p>
    <div className="skill-architecture-map">
      <svg className="skill-architecture-lines" viewBox="0 0 800 180" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M128 90 H272" /><path pathLength="1" d="M328 90 H472" /><path pathLength="1" d="M528 90 H672" />
        <circle className="skill-data-particle" cx="128" cy="90" r="3" />
      </svg>
      {nodes.map((node) => <button key={node.id} type="button" className={`skill-architecture-node ${active === node.id ? "is-active" : ""}`} onFocus={() => setActive(node.id)} onMouseEnter={() => setActive(node.id)} onClick={() => setActive(node.id)} aria-pressed={active === node.id}><strong>{node.name}</strong><span>{node.detail}</span></button>)}
    </div>
  </div>;
}
