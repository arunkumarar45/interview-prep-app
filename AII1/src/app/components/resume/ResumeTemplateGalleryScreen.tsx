import React from "react";
import { ClassicTemplate } from "./templates/ClassicTemplate";
import { ModernTemplate } from "./templates/ModernTemplate";
import { CompactTemplate } from "./templates/CompactTemplate";
import { ArrowRight, ArrowLeft } from "lucide-react";
import type { ResumeFormData } from "../../../types/resume";
import { SectionHeader, Tag, Panel, Btn } from "../design/Primitives";

const sampleData: ResumeFormData = {
  contactInfo: {
    fullName: "Alex Morgan",
    email: "alex.morgan@email.com",
    phone: "(555) 019-2834",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexmorgan",
    portfolio: "github.com/alexmorgan",
  },
  summary:
    "Full-stack software engineer with 4+ years of experience designing fault-tolerant distributed services, low-latency APIs, and responsive TypeScript web interfaces.",
  experience: [
    {
      id: "1",
      title: "Senior Software Engineer",
      company: "TechCorp Inc.",
      location: "San Francisco, CA",
      startDate: "Jan 2022",
      endDate: "Present",
      bullets: [
        "Architected event-driven ingestion pipeline in Go and Kafka processing 4M+ events daily with 99.95% uptime.",
        "Optimized PostgreSQL composite indexing and Redis read caching, reducing API p95 latency from 420ms to 110ms.",
      ],
    },
    {
      id: "2",
      title: "Software Engineer",
      company: "Nimbus Cloud",
      location: "Seattle, WA",
      startDate: "Jun 2020",
      endDate: "Dec 2021",
      bullets: [
        "Built role-based access control and audit logging across 18 REST microservices using Node.js and Express.",
      ],
    },
  ],
  education: [
    {
      id: "1",
      degree: "B.S. in Computer Science",
      institution: "University of California, Berkeley",
      location: "Berkeley, CA",
      startDate: "Aug 2016",
      endDate: "May 2020",
      gpa: "3.85 / 4.0",
    },
  ],
  skills: [
    "Languages: TypeScript, Go, Python, SQL",
    "Frameworks & Cloud: React, Node.js, PostgreSQL, Redis, Docker, AWS",
  ],
  projects: [
    {
      id: "1",
      name: "Query Profiler CLI",
      techStack: "Go, PostgreSQL",
      bullets: [
        "Built static EXPLAIN ANALYZE parser surfacing sequential table scans and missing indexes across staging schemas.",
      ],
    },
  ],
  certifications: [
    {
      id: "1",
      name: "AWS Certified Developer - Associate",
      issuer: "Amazon Web Services",
      date: "2023",
    },
  ],
  sectionOrder: "experienced",
};

export function ResumeTemplateGalleryScreen({
  onSelectTemplate,
  onCancel,
}: {
  onSelectTemplate: (templateId: "classic" | "modern" | "compact") => void;
  onCancel: () => void;
}) {
  const templates = [
    {
      id: "modern" as const,
      name: "Modern Technical",
      desc: "Structured single-column sans-serif hierarchy with crisp terracotta section headers and 2-row date/location alignment. Matched to Workday, Greenhouse, and Lever parsing.",
      Component: ModernTemplate,
    },
    {
      id: "classic" as const,
      name: "Harvard Classic Serif",
      desc: "Traditional academic/corporate Times serif layout with centered contact block, italic affiliations, and solid horizontal dividers.",
      Component: ClassicTemplate,
    },
    {
      id: "compact" as const,
      name: "Compact 1-Page",
      desc: "Tight 0.5in margins and condensed vertical rhythm modeled on engineering one-page standards so broader work and project sets fit cleanly on Page 1.",
      Component: CompactTemplate,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 text-[#24231F] space-y-8">
      <div>
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#66635B] hover:text-[#24231F] cursor-pointer mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>

        <SectionHeader
          eyebrow="Template Selection"
          title="Choose an ATS-Friendly Layout"
          description="Every template enforces strict single-column reading order, standard PDF fonts, hanging bullet indents, and zero multi-column tables."
          right={<Tag variant="neutral">Single-Column PDF Export</Tag>}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {templates.map(({ id, name, desc, Component }) => (
          <Panel
            key={id}
            className="flex flex-col justify-between p-5 hover:border-[#D96B42] transition-colors"
          >
            <div>
              <div className="w-full h-[330px] overflow-hidden rounded-lg border border-[#E5E0D8] bg-[#EFECE6] p-3 mb-4 relative">
                <div className="scale-[0.43] origin-top-left w-[232%] h-[232%] pointer-events-none select-none shadow-sm">
                  <Component data={sampleData} />
                </div>
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#24231F]/85 text-[10px] font-medium text-white">
                  1:1 PDF Layout Preview
                </span>
              </div>

              <h2 className="text-lg font-bold text-[#24231F] mb-1">{name}</h2>
              <p className="text-xs text-[#66635B] leading-relaxed mb-4">{desc}</p>
            </div>

            <Btn variant="primary" className="w-full" onClick={() => onSelectTemplate(id)}>
              Use {name} <ArrowRight className="w-4 h-4" />
            </Btn>
          </Panel>
        ))}
      </div>
    </div>
  );
}
