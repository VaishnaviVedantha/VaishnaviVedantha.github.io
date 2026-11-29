export const skillCategories = ["All", "Frontend", "Backend", "Databases", "Tools"] as const;
export type SkillCategory = (typeof skillCategories)[number];

export type Skill = {
  name: string;
  category: Exclude<SkillCategory, "All">;
  icon: "atom" | "braces" | "file" | "palette" | "server" | "route" | "python" | "zap" | "database" | "cylinder" | "git" | "github" | "container";
};

export const skills: Skill[] = [
  { name: "React", category: "Frontend", icon: "atom" },
  { name: "JavaScript", category: "Frontend", icon: "braces" },
  { name: "HTML5", category: "Frontend", icon: "file" },
  { name: "CSS3", category: "Frontend", icon: "palette" },
  { name: "Node.js", category: "Backend", icon: "server" },
  { name: "Express", category: "Backend", icon: "route" },
  { name: "Python", category: "Backend", icon: "python" },
  { name: "FastAPI", category: "Backend", icon: "zap" },
  { name: "REST APIs", category: "Backend", icon: "braces" },
  { name: "MySQL", category: "Databases", icon: "database" },
  { name: "MongoDB", category: "Databases", icon: "cylinder" },
  { name: "Git", category: "Tools", icon: "git" },
  { name: "GitHub", category: "Tools", icon: "github" },
  { name: "Docker", category: "Tools", icon: "container" },
];
