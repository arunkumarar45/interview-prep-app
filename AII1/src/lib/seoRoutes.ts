export interface SeoRouteMeta {
  path: string;
  screen:
    | "landing"
    | "seo-mock-interview"
    | "seo-resume-analyzer"
    | "seo-technical-practice"
    | "seo-project-defense";
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
}

export const SITE_ORIGIN = "https://interviewprepai.me";

export const SEO_ROUTES: SeoRouteMeta[] = [
  {
    path: "/",
    screen: "landing",
    title: "InterviewPrep AI — Engineering Interview Practice, Quizzes & Resume Studio",
    description:
      "Prepare for software engineering and computer science interviews with adaptive mock interviews, 20 canonical CS topic quizzes, code-grounded project defense, and an ATS-friendly resume studio.",
    eyebrow: "Technical Interview Preparation Studio",
    h1: "Structured interview practice, grounded in your real code.",
    intro:
      "Drill 20 canonical CS subjects, rehearse technical and behavioral interviews via voice or text, defend repository architecture, and build ATS-friendly single-column resumes.",
  },
  {
    path: "/ai-mock-interview",
    screen: "seo-mock-interview",
    title: "AI Mock Interview Practice (Voice & Text) | InterviewPrep AI",
    description:
      "Practice technical, behavioral (STAR), resume deep-dive, and project defense mock interviews with rubric-based feedback using your own Gemini API key.",
    eyebrow: "Mock Interview Room",
    h1: "Practice Technical & Behavioral Interviews in Voice or Text",
    intro:
      "Rehearse structured engineering, HR behavioral, resume deep-dive, and repository defense rounds with evaluation across clarity, concept coverage, and conversational filler words.",
  },
  {
    path: "/resume-analyzer",
    screen: "seo-resume-analyzer",
    title: "ATS-Friendly Resume Builder & Audit | InterviewPrep AI",
    description:
      "Upload any existing PDF resume to convert and edit into clean single-column ATS layouts, audit action verbs, check PDF text extractability, and export readable PDFs.",
    eyebrow: "Resume Studio",
    h1: "ATS-Friendly Single-Column Resumes & Bullet Auditing",
    intro:
      "Convert messy PDF drafts into clean single-column templates (Modern Technical, Harvard Classic, Compact 1-Page), pull project bullets from repositories, and run deterministic PDF extraction audits.",
  },
  {
    path: "/technical-interview-practice",
    screen: "seo-technical-practice",
    title: "Technical Interview Practice Across 20 CS Subjects | InterviewPrep AI",
    description:
      "Test your computer science fundamentals across Data Structures, Algorithms, System Design, DBMS, Operating Systems, TypeScript, Go, Java, Python, and custom PDF lecture notes.",
    eyebrow: "20 Canonical CS Subjects",
    h1: "Technical Interview Practice Across Core Computer Science",
    intro:
      "Generate focused multiple-choice drills across 20 core engineering domains or upload PDF lecture notes to turn your own study materials into practice quizzes.",
  },
  {
    path: "/project-interview-preparation",
    screen: "seo-project-defense",
    title: "Project Codebase Defense & GitHub Interview Prep | InterviewPrep AI",
    description:
      "Analyze public GitHub repositories or ZIP archives to map architecture, security observations, elevator pitches, and code-verified technical interview questions.",
    eyebrow: "Repository Defense",
    h1: "Defend Your Real Project Code in Engineering Interviews",
    intro:
      "Upload a project ZIP or link a public GitHub repository to extract real architecture summaries, data flows, key files, security observations, and source-verified defense questions.",
  },
];

export function getSeoMetaByScreen(screen: string): SeoRouteMeta | undefined {
  return SEO_ROUTES.find((r) => r.screen === screen);
}

export function getSeoMetaByPath(pathname: string): SeoRouteMeta | undefined {
  const norm = pathname.toLowerCase().replace(/\/$/, "") || "/";
  return SEO_ROUTES.find((r) => r.path === norm);
}

function setMetaAttr(selector: string, attr: string, value: string): void {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export function applyRouteSeoMeta(screen: string): void {
  if (typeof document === "undefined") return;
  const meta = getSeoMetaByScreen(screen) ?? SEO_ROUTES[0];
  const canonicalUrl = meta.path === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${meta.path}`;

  document.title = meta.title;
  setMetaAttr('meta[name="description"]', "content", meta.description);
  setMetaAttr('link[rel="canonical"]', "href", canonicalUrl);
  setMetaAttr('meta[property="og:url"]', "content", canonicalUrl);
  setMetaAttr('meta[property="og:title"]', "content", meta.title);
  setMetaAttr('meta[property="og:description"]', "content", meta.description);
  setMetaAttr('meta[name="twitter:url"]', "content", canonicalUrl);
  setMetaAttr('meta[name="twitter:title"]', "content", meta.title);
  setMetaAttr('meta[name="twitter:description"]', "content", meta.description);
}
