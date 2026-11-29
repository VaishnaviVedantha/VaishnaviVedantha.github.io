export type Experience = {
  company: string;
  role: string;
  summary: string;
  details: string[];
  technologies: string[];
};

export const experience: Experience[] = [
  {
    company: "Changma Shristi",
    role: "Software Engineer",
    summary: "Full-stack development across web interfaces, services, and data layers.",
    details: ["Built application experiences with React and Node.js.", "Developed Python/FastAPI services and REST APIs.", "Worked with databases, Docker, and deployment workflows."],
    technologies: ["React", "Node.js", "Python", "FastAPI", "REST APIs", "Databases", "Docker", "Deployment"],
  },
  {
    company: "IBAB",
    role: "Software Engineer",
    summary: "Contributed to application development for academic operations.",
    details: ["Developed a QR Attendance Management System.", "Built a Faculty Recruitment Application.", "Implemented role-based workflows across the applications."],
    technologies: ["React", "Node.js", "MySQL"],
  },
  {
    company: "NTT Data",
    role: "Network Engineer",
    summary: "Supported HDFC Bank network monitoring, troubleshooting, and incident management.",
    details: ["Monitored HDFC Bank network operations.", "Investigated and troubleshot network issues.", "Supported incident handling, ITSM, and service-provider coordination."],
    technologies: ["Network Monitoring", "Troubleshooting", "Incident Handling", "ITSM", "Service-provider Coordination"],
  },
];
