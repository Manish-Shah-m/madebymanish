/**
 * Central configuration — edit this file to update contact details,
 * project links and copy across the whole portfolio.
 */

export const site = {
  name: "Manish Shah",
  // ▼ REPLACE these with the real handles / address
  email: "whoismanish12@gmail.com",
  instagram: "https://www.instagram.com/manish_maxed_out",
  github: "https://github.com/Manish-Shah-m",
  instagramHandle: "@manish_maxed_out",
  githubHandle: "github.com/Manish-Shah-m",
  /**
   * Optional: a form endpoint (Formspree, Getform, your own Express route…).
   * Set VITE_CONTACT_ENDPOINT at build time, or paste the URL here.
   * If empty, the form falls back to opening the visitor's email app —
   * it never pretends a message was sent.
   */
  formEndpoint: (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined) ?? "",
};

export type NavId = "home" | "about" | "projects" | "lab" | "services" | "contact";

export const navItems: { id: NavId; label: string; n: string }[] = [
  { id: "home", label: "Home", n: "00" },
  { id: "about", label: "About", n: "01" },
  { id: "projects", label: "Projects", n: "02" },
  { id: "lab", label: "Data Lab", n: "03" },
  { id: "services", label: "Services", n: "04" },
  { id: "contact", label: "Contact", n: "05" },
];

/* ------------------------------------------------------------------ */
/* Pillars                                                             */
/* ------------------------------------------------------------------ */
export type PillarId = "design" | "develop" | "data";

export const pillars: {
  id: PillarId;
  n: string;
  title: string;
  blurb: string;
  skills: string[];
}[] = [
  {
    id: "design",
    n: "01",
    title: "Web Design",
    blurb: "Interfaces that feel considered — from first sketch to a responsive, systemised layout.",
    skills: [
      "UI/UX Design",
      "Website Design",
      "Responsive Interfaces",
      "Figma",
      "Visual Storytelling",
      "Design Systems",
    ],
  },
  {
    id: "develop",
    n: "02",
    title: "Full-Stack Development",
    blurb: "The MERN stack and friends — building the things I design, end to end.",
    skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Next.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "MySQL",
      "API Development",
      "App Architecture",
    ],
  },
  {
    id: "data",
    n: "03",
    title: "Data Science",
    blurb: "Python, analysis and machine learning — learning to make numbers legible.",
    skills: [
      "Python",
      "Data Analysis",
      "Data Visualization",
      "Machine Learning",
      "Statistical Exploration",
      "Data-Driven Problem Solving",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */
export const categories = [
  "Web Design",
  "Frontend Development",
  "Full-Stack / MERN",
  "Data Science",
  "Machine Learning",
  "Experiments",
] as const;
export type Category = (typeof categories)[number];

export type ArtKind =
  | "archive"
  | "skin"
  | "food"
  | "fashion"
  | "mountain"
  | "health"
  | "agri"
  | "corp"
  | "green"
  | "database"
  | "kmeans"
  | "shap"
  | "curves";

export type Tone = "clay" | "moss" | "sand" | "ink" | "sun" | "rose";

export interface Project {
  id: string;
  name: string;
  kind: string;
  description: string;
  categories: Category[];
  tech: string[];
  art: ArtKind;
  tone: Tone;
  /** Add a real screenshot URL/path to replace the illustrated preview */
  image?: string;
  /** Add the deployed URL to show a "Live preview" link */
  live?: string;
  /** Repository URL; the GitHub link is hidden while empty */
  repo?: string;
  /** Jump to a section of this portfolio instead of an external site */
  internal?: NavId;
}

export const projects: Project[] = [
  {
    id: "dermalign",
    name: "DermAlign",
    kind: "AI-Powered Skincare Recommendation System",
    description:
      "Built a full-stack skincare platform that generates personalized product and routine recommendations from users' skin concerns, skin assessments, and ingredient preferences.",
    categories: ["Machine Learning", "Full-Stack / MERN"],
    tech: ["Python", "Scikit-learn", "Pandas", "React"],
    art: "skin",
    tone: "rose",
    live: "", // deployed URL
    repo: "", // repository URL
  },
  {
    id: "bit-nepal",
    name: "BIT Nepal",
    kind: "BIT Past Question & Learning Platform",
    description:
      "Developed a web platform providing PU BIT students with past examination questions, study materials, important topics, and academic resources.",
    categories: ["Full-Stack / MERN", "Web Design"],
    tech: ["React", "Node.js", "Express.js", "MongoDB"],
    art: "archive",
    tone: "sand",
    live: "", // deployed URL
    repo: "", // repository URL
  },
  {
    id: "datadock",
    name: "DataDock",
    kind: "Database Management & Query Platform",
    description:
      "Developed a database management platform supporting PostgreSQL, MySQL, and MongoDB, enabling users to explore databases and perform CRUD operations through an intuitive interface.",
    categories: ["Full-Stack / MERN"],
    tech: ["PostgreSQL", "MySQL", "MongoDB"],
    art: "database",
    tone: "ink",
    live: "", // deployed URL
    repo: "", // repository URL
  },
  {
    id: "foodexpress",
    name: "FoodExpress",
    kind: "Online Food Ordering Platform",
    description:
      "Built an online food ordering platform with an AI-powered chatbot that answers customers' food-related queries. Integrated an interactive map for delivery location selection, with automated delivery charges calculated from distance.",
    categories: ["Full-Stack / MERN", "Frontend Development"],
    tech: ["AI chatbot", "Interactive maps"],
    art: "food",
    tone: "sun",
    live: "", // deployed URL
    repo: "", // repository URL
  },
  {
    id: "pregnancy-guide-nepal",
    name: "Pregnancy Guide Nepal",
    kind: "Maternal Health & Wellness Platform",
    description:
      "Developed a digital resource platform offering pregnancy guidance, nutrition plans, medical alerts, baby care information, and mental wellness support for Nepali mothers.",
    categories: ["Frontend Development", "Web Design"],
    tech: ["HTML", "CSS", "JavaScript"],
    art: "health",
    tone: "clay",
    live: "", // deployed URL
    repo: "", // repository URL
  },
  {
    id: "himalayan-drive",
    name: "Himalayan Drive",
    kind: "3D Browser-Based Highway Driving Game",
    description:
      "A browser-based 3D highway driving game inspired by Nepal's roads. No accounts; progress lives in localStorage (key: himalayan-drive).",
    categories: ["Experiments", "Frontend Development"],
    tech: ["3D", "localStorage"],
    art: "mountain",
    tone: "moss",
    live: "", // deployed URL
    repo: "", // repository URL
  },
];

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */
export const services = {
  design: [
    "UI/UX Design",
    "Website Design",
    "Responsive Interface Design",
    "Figma Prototyping",
    "Design Systems",
    "Visual Direction",
  ],
  develop: [
    "Frontend Development",
    "Full-Stack Development",
    "MERN Stack Applications",
    "React and Next.js Development",
    "Node.js and Express.js",
    "MongoDB Integration",
    "REST API Development",
    "Responsive Web Applications",
  ],
  decode: [
    "Data Analysis",
    "Data Visualization",
    "Machine Learning Experiments",
    "Data-Driven Insights",
    "Interactive Data Experiences",
    "Exploratory Data Analysis",
  ],
};
