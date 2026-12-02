jest.mock("../lib/supabase", () => ({
  supabaseAdmin: {
    from: jest.fn(),
  },
}));

import {
  generateResumePdfBuffer,
  runAtsValidation,
  normalizePrefillData,
  type ResumeFormData,
} from "../routes/resume";
import { parsePdfSafely } from "../lib/textUtils";

const SAMPLE_RESUME: ResumeFormData = {
  contactInfo: {
    fullName: "Arun Kumar",
    email: "arun@example.com",
    phone: "(555) 234-5678",
    location: "Bengaluru, IN",
    linkedin: "linkedin.com/in/arunkumar",
    portfolio: "github.com/arunkumar",
  },
  summary:
    "Full-stack software engineer experienced in distributed Node.js services, TypeScript frontends, and PostgreSQL optimization.",
  experience: [
    {
      id: "exp-1",
      title: "Software Engineer",
      company: "CloudScale Systems",
      location: "Bengaluru, IN",
      startDate: "Jan 2024",
      endDate: "Present",
      bullets: [
        "Engineered async PDF export pipeline processing 12,000+ resumes weekly without timeouts.",
        "Reduced API p95 latency by 38% via composite PostgreSQL indexes and Redis read-through caching.",
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "B.Tech in Computer Science",
      institution: "National Institute of Technology",
      location: "Trichy, IN",
      startDate: "2020",
      endDate: "2024",
      gpa: "8.9 / 10",
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "InterviewPrep AI",
      techStack: "TypeScript, React, Express, PostgreSQL",
      bullets: [
        "Built deterministic AST/repository analyzer extracting grounded engineering defense questions.",
      ],
      source: "manual",
    },
  ],
  skills: [
    "Languages: TypeScript, Python, Go, SQL",
    "Frameworks & Cloud: React, Node.js, PostgreSQL, Docker",
  ],
  certifications: [
    {
      id: "cert-1",
      name: "AWS Certified Developer - Associate",
      issuer: "Amazon Web Services",
      date: "2024",
    },
  ],
  sectionOrder: "experienced",
};

describe("Resume PDF Engine & Normalization", () => {
  it("generates selectable single-column ATS PDFs for all 3 templates", async () => {
    for (const tpl of ["classic", "modern", "compact"] as const) {
      const { pdfBytes, pageCount } = await generateResumePdfBuffer(tpl, SAMPLE_RESUME);
      expect(pageCount).toBe(1);
      expect(pdfBytes.byteLength).toBeGreaterThan(1500);

      const report = await runAtsValidation(Buffer.from(pdfBytes), SAMPLE_RESUME, pageCount);
      expect(report.overallScore).toBeGreaterThanOrEqual(95);
      expect(report.status).toBe("PASS");
      expect(report.detectedContact.name.found).toBe(true);
      expect(report.detectedContact.email.found).toBe(true);
      expect(report.detectedContact.phone.found).toBe(true);
      expect(report.detectedContact.linkedin.found).toBe(true);

      // Force a pooled Node Buffer slice (byteOffset > 0) to verify zero-offset guard
      const slab = Buffer.allocUnsafe(pdfBytes.byteLength + 16);
      Buffer.from(pdfBytes).copy(slab, 8);
      const pooledSlice = slab.subarray(8, 8 + pdfBytes.byteLength);
      expect(pooledSlice.byteOffset).toBeGreaterThan(0);
      const pooledReport = await runAtsValidation(pooledSlice, SAMPLE_RESUME, pageCount);
      expect(pooledReport.overallScore).toBeGreaterThanOrEqual(95);

      const parsed = await parsePdfSafely(pdfBytes);
      expect(parsed.text).toContain("Arun Kumar");
      expect(parsed.text).toContain("CloudScale Systems");
      expect(parsed.text).toContain("Trichy, IN");
      expect(parsed.text).toContain("Languages:");
    }
  });

  it("supports academic sectionOrder placing Education before Work Experience", async () => {
    const academicResume: ResumeFormData = {
      ...SAMPLE_RESUME,
      sectionOrder: "academic",
      contactInfo: {
        ...SAMPLE_RESUME.contactInfo,
        customFields: [{ id: "cf-1", label: "LeetCode", value: "leetcode.com/u/arun" }],
      },
      certifications: [{ id: "blank", name: "", issuer: "", date: "" }],
      customSections: [
        {
          id: "sec-1",
          title: "Achievements & Awards",
          items: ["Finalist, National Systems Engineering Hackathon 2024"],
        },
      ],
    };
    const { pdfBytes } = await generateResumePdfBuffer("compact", academicResume);
    const parsed = await parsePdfSafely(pdfBytes);

    const eduPos = parsed.text.indexOf("EDUCATION");
    const expPos = parsed.text.indexOf("WORK EXPERIENCE");
    expect(eduPos).toBeGreaterThan(-1);
    expect(expPos).toBeGreaterThan(-1);
    expect(eduPos).toBeLessThan(expPos);
    expect(parsed.text).toContain("leetcode.com/u/arun");
    expect(parsed.text).toContain("ACHIEVEMENTS & AWARDS");
    expect(parsed.text).not.toContain("CERTIFICATIONS");
  });

  it("normalizes imperfect AI extraction outputs cleanly into valid ResumeFormData", () => {
    const normalized = normalizePrefillData({
      contactInfo: { fullName: " Jane Doe ", email: "jane@example.com" },
      experience: [{ title: "Intern", company: "Acme", bullets: "Built service\nWrote tests" }],
      education: [{ institution: "MIT", degree: "B.S. CS" }],
      skills: { languages: ["Python", "Go"], cloud: "Docker, AWS" },
    });

    expect(normalized.contactInfo.fullName).toBe("Jane Doe");
    expect(normalized.experience[0].id).toBe("exp-1");
    expect(normalized.experience[0].bullets).toEqual(["Built service", "Wrote tests"]);
    expect(normalized.education[0].id).toBe("edu-1");
    expect(normalized.skills).toEqual(["Python", "Go", "Docker", "AWS"]);
  });
});
