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
  available: true,
  availabilityText: "Open to new projects",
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
  featured?: boolean;
  /** Add a real screenshot URL/path to replace the illustrated preview */
  image?: string;
  /** Add the deployed URL to show a "Live preview" link */
  live?: string;
  /** Add the exact repository URL; otherwise a GitHub search link is used */
  repo?: string;
  /** Jump to a section of this portfolio instead of an external site */
  internal?: NavId;
}

export const projects: Project[] = [
  {
    id: "dermalign",
    name: "DermAlign",
    kind: "AI skincare recommendations",
    description:
      "An AI-powered skincare recommendation system that matches skin concerns and preferences to suitable product suggestions.",
    categories: ["Machine Learning", "Full-Stack / MERN"],
    tech: ["Python", "Scikit-learn", "Pandas", "React"],
    art: "skin",
    tone: "rose",
    featured: true,
  },
  {
    id: "stitch-hue",
    name: "STITCH & HUE",
    kind: "E-commerce platform",
    description:
      "An online storefront with product browsing, cart and checkout flow, designed around a clean editorial look.",
    categories: ["Full-Stack / MERN", "Web Design"],
    tech: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
    art: "fashion",
    tone: "clay",
    featured: true,
  },
  {
    id: "javafood",
    name: "JavaFood",
    kind: "Food delivery application",
    description:
      "An online food delivery app covering menu browsing, cart management and the ordering flow.",
    categories: ["Full-Stack / MERN"],
    tech: ["JavaScript", "Node.js", "Express.js", "MongoDB"],
    art: "food",
    tone: "sun",
    featured: true,
  },
  {
    id: "himalayan-home",
    name: "Himalayan Home",
    kind: "Travel & tourism website",
    description:
      "A travel and tourism website with destination storytelling, built to feel calm, scenic and easy to browse.",
    categories: ["Web Design", "Frontend Development"],
    tech: ["React", "Tailwind CSS", "Figma"],
    art: "mountain",
    tone: "moss",
    featured: true,
  },
  {
    id: "bit-past-questions",
    name: "BIT Past Questions",
    kind: "Academic question archive",
    description:
      "A searchable archive of past exam questions so students can revise by subject and semester.",
    categories: ["Full-Stack / MERN"],
    tech: ["React", "Node.js", "Express.js", "MongoDB"],
    art: "archive",
    tone: "sand",
    featured: true,
  },
  {
    id: "nepal-green-alliance",
    name: "Nepal Green Alliance",
    kind: "NGO website",
    description:
      "A website for an environmental non-profit — focused on clear storytelling, approachable content and accessibility.",
    categories: ["Web Design", "Frontend Development"],
    tech: ["React", "Tailwind CSS", "Figma"],
    art: "green",
    tone: "moss",
    featured: true,
  },
  {
    id: "agrinepal-cropnest",
    name: "AgriNepal / CropNest",
    kind: "Agriculture platform",
    description:
      "An agriculture-focused digital platform that brings crop information and farming resources into one place.",
    categories: ["Full-Stack / MERN"],
    tech: ["React", "Node.js", "Express.js", "MongoDB"],
    art: "agri",
    tone: "sand",
  },
  {
    id: "pregnancy-guide-nepal",
    name: "Pregnancy Guide Nepal",
    kind: "Health information platform",
    description:
      "An informational health platform that presents pregnancy guidance in a clear, readable and gentle interface.",
    categories: ["Frontend Development", "Web Design"],
    tech: ["HTML", "CSS", "JavaScript"],
    art: "health",
    tone: "rose",
  },
  {
    id: "atom",
    name: "ATOM",
    kind: "Corporate website",
    description:
      "A corporate website with a structured layout, strong typography and a responsive component system.",
    categories: ["Frontend Development", "Web Design"],
    tech: ["React", "Next.js", "Tailwind CSS"],
    art: "corp",
    tone: "ink",
  },
  {
    id: "kmeans-playground",
    name: "K-Means Playground",
    kind: "Interactive experiment",
    description:
      "A live clustering sandbox with real k-means maths, draggable centroids and an elbow chart — right on this site.",
    categories: ["Data Science", "Experiments"],
    tech: ["TypeScript", "React", "SVG", "k-means++"],
    art: "kmeans",
    tone: "ink",
    internal: "lab",
  },
  {
    id: "explainability-lab",
    name: "Explainability Lab",
    kind: "Interactive experiment",
    description:
      "Exact SHAP-style feature contributions for a logistic-regression model trained in the browser on a synthetic dataset.",
    categories: ["Machine Learning", "Experiments"],
    tech: ["TypeScript", "Logistic Regression", "SHAP values"],
    art: "shap",
    tone: "ink",
    internal: "lab",
  },
  {
    id: "diagnostics-lab",
    name: "Model Diagnostics Lab",
    kind: "Interactive experiment",
    description:
      "Under- and over-fitting explored with real polynomial fits, learning curves and a live confusion matrix.",
    categories: ["Machine Learning", "Data Science", "Experiments"],
    tech: ["TypeScript", "Polynomial regression", "Metrics"],
    art: "curves",
    tone: "ink",
    internal: "lab",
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

export function repoLink(p: Project): string {
  return p.repo ?? `${site.github}?tab=repositories&q=${encodeURIComponent(p.name.split(" / ")[0])}`;
}
