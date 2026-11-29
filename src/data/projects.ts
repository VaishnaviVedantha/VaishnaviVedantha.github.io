export type ProjectCategory = "Professional" | "Academic" | "Personal" | "Infrastructure";
export type ProjectFilter = "Featured" | "All" | ProjectCategory;

export type ProjectPreview =
  | "compliance"
  | "collaboration"
  | "attendance"
  | "recruitment"
  | "network"
  | "monitoring"
  | "automation"
  | "delivery"
  | "cinema"
  | "commerce"
  | "portfolio";

export type Project = {
  id: string;
  name: string;
  summary: string;
  featured?: boolean;
  categories: ProjectCategory[];
  overview: string;
  contributions: string[];
  features: string[];
  stack: string[];
  focus: string[];
  preview: ProjectPreview;
  githubUrl?: string;
};

export const projectFilters: ProjectFilter[] = ["Featured", "All", "Professional", "Academic", "Personal", "Infrastructure"];

export const projects: Project[] = [
  {
    id: "getdo",
    name: "GetDO — Aerospace Certification & Compliance Platform",
    summary: "Professional contribution to enterprise aerospace compliance workflows.",
    featured: true,
    categories: ["Professional"],
    overview: "A professional contribution to an enterprise aerospace platform supporting DO-178C, DO-254, and aviation compliance workflows.",
    contributions: [
      "Designed and developed workflows for the Design & Development module.",
      "Implemented requirements management, traceability, certification workflows, and compliance documentation.",
      "Built a rich-text editor inspired by Word and Google Docs, with IBM DOORS-like requirements functionality.",
      "Created reusable React components and integrated FastAPI REST services.",
      "Worked with PostgreSQL workflows, MinIO document artifacts, and cross-functional D&D, SCM, V&V, and Certification teams.",
    ],
    features: ["Requirements management", "Traceability", "Certification workflows", "Compliance documentation", "Rich-text editing", "Document artifacts"],
    stack: ["React", "JavaScript", "Python", "FastAPI", "PostgreSQL", "MinIO", "Docker", "REST APIs"],
    focus: ["Enterprise development", "Traceability", "Compliance", "Document management"],
    preview: "compliance",
  },
  {
    id: "taskgor",
    name: "Taskgor — Task & Document Management Platform",
    summary: "Professional contribution to a full-stack collaboration platform.",
    featured: true,
    categories: ["Professional"],
    overview: "A professional contribution to a full-stack collaboration platform for task, document, and team workflows.",
    contributions: [
      "Contributed to role-based access control, secure authentication, and public/private key license management.",
      "Built collaboration capabilities including WebSocket real-time chat, Gantt charts, dashboards, and data visualization.",
      "Supported AI-assisted documents, presentation customization, and document storage and management.",
      "Worked across deployment and storage workflows using Docker, managed platforms, MinIO, and Cloudflare R2.",
    ],
    features: ["RBAC", "Secure authentication", "Real-time chat", "Gantt charts", "Dashboards", "AI-assisted documents", "Document management"],
    stack: ["React", "JavaScript", "Python", "FastAPI", "MongoDB Atlas", "WebSockets", "MinIO", "Cloudflare R2", "Docker", "Render", "Netlify", "Vercel"],
    focus: ["Full-stack architecture", "Security", "Collaboration", "Deployment"],
    preview: "collaboration",
  },
  {
    id: "attendance",
    name: "Student & Faculty Attendance System",
    summary: "QR attendance with subject-wise analytics and role-based dashboards.",
    featured: true,
    categories: ["Professional"],
    overview: "A QR-based attendance system where students scan codes and faculty view real-time, subject-wise analytics.",
    contributions: ["Developed QR-based attendance workflows.", "Created role-based dashboards.", "Built reusable APIs and a structured data layer."],
    features: ["QR attendance", "Subject-wise analytics", "Role-based dashboards", "Reusable APIs"],
    stack: ["React", "Node.js", "MySQL"],
    focus: ["Role-based workflows", "Analytics", "Reusable APIs"],
    preview: "attendance",
  },
  {
    id: "recruitment",
    name: "Faculty Recruitment Application",
    summary: "Multi-role recruitment workflows for applicants, reviewers, and administrators.",
    featured: true,
    categories: ["Professional"],
    overview: "An end-to-end recruitment platform supporting applicant submissions, reviewer evaluation, and administrator control.",
    contributions: ["Developed applicant, reviewer, and administrator workflows.", "Implemented secure multi-role access.", "Built the application around a modular three-tier architecture."],
    features: ["Applicant submissions", "Reviewer workflows", "Admin controls", "Secure multi-role access"],
    stack: ["React", "Node.js", "MySQL"],
    focus: ["Role-based workflows", "Three-tier architecture", "Backend APIs"],
    preview: "recruitment",
  },
  {
    id: "hdfc-network",
    name: "HDFC Bank — Network Operations",
    summary: "Network monitoring, incident management, and branch coordination.",
    categories: ["Infrastructure"],
    overview: "Network operations support focused on router monitoring, troubleshooting, incident management, outage resolution, and branch coordination.",
    contributions: ["Monitored router and infrastructure device status.", "Supported incident tracking and outage resolution through ITSM.", "Coordinated with branch teams around network issues."],
    features: ["Router monitoring", "Incident management", "Outage resolution", "Branch coordination"],
    stack: ["Xshell", "ITSM", "Excel"],
    focus: ["Network operations", "Troubleshooting", "Incident handling"],
    preview: "network",
  },
  {
    id: "mcn-operations",
    name: "MCN Operations — Network Troubleshooting",
    summary: "Device monitoring, troubleshooting, escalations, and service coordination.",
    categories: ["Infrastructure"],
    overview: "Network troubleshooting and operations work across monitoring, device status checks, escalation handling, and coordination.",
    contributions: ["Checked router and device status using Cisco vManage.", "Tracked and updated network issues in ITSM.", "Monitored network activity through Cisco Meraki and coordinated escalations."],
    features: ["Device monitoring", "Troubleshooting", "ITSM updates", "Escalations"],
    stack: ["Xshell", "ITSM", "Cisco vManage", "Cisco Meraki", "XTAM", "Excel"],
    focus: ["Network troubleshooting", "Monitoring", "Escalations"],
    preview: "monitoring",
  },
  {
    id: "rpa-result-analysis",
    name: "RPA for Result Analysis",
    summary: "Automated result extraction, processing, and report generation.",
    categories: ["Academic"],
    overview: "An RPA workflow for extracting, processing, and generating student result reports.",
    contributions: ["Automated result extraction and data processing.", "Created report-generation workflows.", "Used workflow-based orchestration for end-to-end automation."],
    features: ["Result extraction", "Data processing", "Report generation", "Workflow orchestration"],
    stack: ["UiPath", "Excel", "VB", "C#"],
    focus: ["Automation", "Reporting", "Workflow design"],
    preview: "automation",
    githubUrl: "https://github.com/VaishnaviVedantha10/RPA-for-Result-Analysis-UiPath",
  },
  {
    id: "food-grain",
    name: "Food Grain Delivery System",
    summary: "E-commerce ordering, inventory, and delivery management.",
    categories: ["Academic"],
    overview: "An e-commerce model for order placement, stock tracking, and delivery management.",
    contributions: ["Built order placement workflows.", "Implemented inventory and delivery management.", "Designed data-backed e-commerce interactions."],
    features: ["Ordering", "Inventory tracking", "Delivery management"],
    stack: ["C#", "MySQL"],
    focus: ["E-commerce workflows", "Inventory", "Delivery management"],
    preview: "delivery",
    githubUrl: "https://github.com/VaishnaviVedantha10/Food-Grain-Delivery-System",
  },
  {
    id: "dramaflex",
    name: "DRAMAFLEX — Movie Ticket Booking",
    summary: "Mobile movie selection, seat booking, and payment simulation.",
    categories: ["Academic"],
    overview: "A mobile application for browsing movies, selecting seats, booking tickets, and simulating payments.",
    contributions: ["Created movie selection and booking flows.", "Implemented seat matrix mapping.", "Used local storage for application data."],
    features: ["Movie selection", "Seat booking", "Payment simulation", "Local storage"],
    stack: ["Java", "SQLite", "Android Studio"],
    focus: ["Mobile UI", "Seat mapping", "Local data"],
    preview: "cinema",
    githubUrl: "https://github.com/VaishnaviVedantha10/DRAMAFLEX-Movie-Ticket-Booking",
  },
  {
    id: "earrings-store",
    name: "E-Commerce Website (Earrings)",
    summary: "Responsive product catalogue with smooth navigation.",
    categories: ["Personal"],
    overview: "A frontend e-commerce website for browsing products through a responsive catalogue and navigation experience.",
    contributions: ["Built responsive product catalogue layouts.", "Created interactive navigation elements.", "Improved the browsing flow across screen sizes."],
    features: ["Product catalogue", "Responsive layout", "Navigation"],
    stack: ["HTML", "CSS", "JavaScript"],
    focus: ["Responsive UI", "Product browsing", "Frontend development"],
    preview: "commerce",
    githubUrl: "https://github.com/VaishnaviVedantha10/E-Commerce-Website-Earrings",
  },
  {
    id: "portfolio",
    name: "Personal Portfolio Website",
    summary: "Responsive personal website for projects, experience, and certifications.",
    categories: ["Personal"],
    overview: "A responsive personal website for presenting projects, experience, and certifications.",
    contributions: ["Created a responsive interface and animations.", "Organized the site with a modular structure.", "Optimized the experience for performance."],
    features: ["Responsive UI", "Animations", "Modular structure"],
    stack: ["HTML", "CSS", "JavaScript"],
    focus: ["Personal presentation", "Responsive design", "Performance"],
    preview: "portfolio",
    githubUrl: "https://github.com/VaishnaviVedantha10/Portfolio-Vaishnavi-Vedantha",
  },
];
