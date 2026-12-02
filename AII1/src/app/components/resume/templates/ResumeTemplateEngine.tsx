import React from "react";
import type { ResumeFormData } from "../../../../types/resume";

export type ResumeTemplateVariant = "classic" | "modern" | "compact";

interface VariantConfig {
  containerClass: string;
  headerWrapClass: string;
  nameClass: string;
  contactClass: string;
  sectionHeadingClass: string;
  bodyTextClass: string;
  entrySpacingClass: string;
  sectionTopClass: string;
}

const VARIANT_CONFIG: Record<ResumeTemplateVariant, VariantConfig> = {
  classic: {
    containerClass:
      "bg-white text-[#141414] p-6 sm:p-10 shadow-sm border border-[#E5E0D8] rounded-sm min-h-[842px] w-full max-w-[680px] mx-auto [font-family:'Times_New_Roman',Times,serif] lining-nums tabular-nums text-[10.5px] leading-[1.42] select-text",
    headerWrapClass: "text-center pb-3 mb-1",
    nameClass: "text-[21px] font-bold tracking-tight text-[#111111] leading-tight",
    contactClass:
      "text-[9.5px] text-[#454545] mt-1 flex flex-wrap justify-center gap-x-2 gap-y-0.5 leading-snug",
    sectionHeadingClass:
      "text-[11px] font-bold uppercase tracking-[0.06em] text-[#111111] border-b border-[#2B2B2B] pb-0.5 mb-2",
    bodyTextClass: "text-[#1E1E1E]",
    entrySpacingClass: "space-y-2.5",
    sectionTopClass: "mt-3.5",
  },
  modern: {
    containerClass:
      "bg-white text-[#24231F] p-6 sm:p-9 shadow-sm border border-[#E5E0D8] rounded-sm min-h-[842px] w-full max-w-[680px] mx-auto [font-family:'Inter','Helvetica_Neue',Arial,sans-serif] lining-nums tabular-nums text-[10.5px] leading-[1.45] select-text",
    headerWrapClass: "pb-3 border-b-2 border-[#24231F]",
    nameClass: "text-[22px] font-bold tracking-tight text-[#1E1D1A] leading-tight",
    contactClass:
      "text-[9.5px] text-[#55524B] mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5 leading-snug",
    sectionHeadingClass:
      "text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#B84E28] border-b border-[#D8D2C8] pb-0.5 mb-2",
    bodyTextClass: "text-[#2A2924]",
    entrySpacingClass: "space-y-2.5",
    sectionTopClass: "mt-3.5",
  },
  compact: {
    containerClass:
      "bg-white text-[#18181B] p-5 sm:p-7 shadow-sm border border-[#E5E0D8] rounded-sm min-h-[842px] w-full max-w-[680px] mx-auto [font-family:'Inter','Helvetica_Neue',Arial,sans-serif] lining-nums tabular-nums text-[9.5px] leading-[1.35] select-text",
    headerWrapClass: "pb-1.5",
    nameClass: "text-[18.5px] font-bold tracking-tight text-[#111113] leading-tight",
    contactClass:
      "text-[8.8px] text-[#52525B] mt-1 flex flex-wrap gap-x-1.5 gap-y-0.5 leading-snug",
    sectionHeadingClass:
      "text-[10px] font-bold uppercase tracking-[0.07em] text-[#18181B] border-b border-[#52525B] pb-0.5 mb-1.5",
    bodyTextClass: "text-[#27272A]",
    entrySpacingClass: "space-y-2",
    sectionTopClass: "mt-2.5",
  },
};

export function AtsResumeDocument({
  data,
  variant,
}: {
  data: ResumeFormData;
  variant: ResumeTemplateVariant;
}) {
  const cfg = VARIANT_CONFIG[variant];
  const {
    contactInfo,
    summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    customSections,
    sectionOrder,
  } = data;

  const customContactItems = (contactInfo?.customFields ?? [])
    .map((cf) => {
      const val = cf.value?.trim() || "";
      const lbl = cf.label?.trim() || "";
      if (!val) return "";
      if (!lbl || /^https?:\/\//i.test(val) || val.includes("/") || val.includes("@")) return val;
      return `${lbl}: ${val}`;
    })
    .filter(Boolean);

  const contactItems = [
    contactInfo?.email?.trim(),
    contactInfo?.phone?.trim(),
    contactInfo?.location?.trim(),
    contactInfo?.linkedin?.trim(),
    contactInfo?.portfolio?.trim(),
    ...customContactItems,
  ].filter((v): v is string => Boolean(v));

  const validExperience = (experience ?? []).filter(
    (e) => e.title?.trim() || e.company?.trim() || (e.bullets ?? []).some((b) => b.trim())
  );
  const validEducation = (education ?? []).filter(
    (e) => e.institution?.trim() || e.degree?.trim()
  );
  const validProjects = (projects ?? []).filter(
    (p) => p.name?.trim() || p.techStack?.trim() || (p.bullets ?? []).some((b) => b.trim())
  );
  const validCerts = (certifications ?? []).filter(
    (c) => c.name?.trim() || c.issuer?.trim() || c.date?.trim()
  );
  const validCustomSections = (customSections ?? []).filter(
    (sec) => sec.title?.trim() && (sec.items ?? []).some((i) => i.trim())
  );

  const renderSummary = () =>
    summary?.trim() ? (
      <section className={cfg.sectionTopClass}>
        <h2 className={cfg.sectionHeadingClass}>Professional Summary</h2>
        <p className={`${cfg.bodyTextClass} leading-snug`}>{summary}</p>
      </section>
    ) : null;

  const renderExperience = () =>
    validExperience.length > 0 ? (
      <section className={cfg.sectionTopClass}>
        <h2 className={cfg.sectionHeadingClass}>Work Experience</h2>
        <div className={cfg.entrySpacingClass}>
          {validExperience.map((exp, idx) => {
            const dateRange = [
              exp.startDate?.trim(),
              exp.endDate?.trim() || (exp.startDate?.trim() ? "Present" : ""),
            ]
              .filter(Boolean)
              .join(" - ");

            return (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline gap-3">
                  <span className="font-bold text-[#141414]">
                    {exp.title?.trim() || "Role"}
                  </span>
                  {dateRange && (
                    <span className="text-[9.2px] text-[#4A473F] shrink-0">{dateRange}</span>
                  )}
                </div>
                {(exp.company?.trim() || exp.location?.trim()) && (
                  <div className="flex justify-between items-baseline gap-3 italic text-[#4A473F] text-[9.5px] mb-1">
                    <span>{exp.company?.trim()}</span>
                    {exp.location?.trim() && (
                      <span className="shrink-0">{exp.location.trim()}</span>
                    )}
                  </div>
                )}
                {exp.bullets?.filter((b) => b.trim()).length > 0 && (
                  <ul className={`list-disc ml-4 pl-1 space-y-0.5 ${cfg.bodyTextClass}`}>
                    {exp.bullets
                      .filter((b) => b.trim())
                      .map((bullet, bIdx) => (
                        <li key={bIdx} className="leading-snug">
                          {bullet}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    ) : null;

  const renderEducation = () =>
    validEducation.length > 0 ? (
      <section className={cfg.sectionTopClass}>
        <h2 className={cfg.sectionHeadingClass}>Education</h2>
        <div className="space-y-2">
          {validEducation.map((edu, idx) => {
            const dateRange = [edu.startDate?.trim(), edu.endDate?.trim()]
              .filter(Boolean)
              .join(" - ");
            const degreeMeta = [
              edu.degree?.trim(),
              edu.gpa?.trim() ? `GPA: ${edu.gpa.trim()}` : "",
            ]
              .filter(Boolean)
              .join(" | ");

            return (
              <div key={edu.id || idx}>
                <div className="flex justify-between items-baseline gap-3">
                  <span className="font-bold text-[#141414]">
                    {edu.institution?.trim() || "University"}
                  </span>
                  {edu.location?.trim() && (
                    <span className="text-[9.2px] text-[#4A473F] shrink-0">
                      {edu.location.trim()}
                    </span>
                  )}
                </div>
                {(degreeMeta || dateRange) && (
                  <div className="flex justify-between items-baseline gap-3 italic text-[#4A473F] text-[9.5px]">
                    <span>{degreeMeta}</span>
                    {dateRange && <span className="shrink-0">{dateRange}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    ) : null;

  const renderProjects = () =>
    validProjects.length > 0 ? (
      <section className={cfg.sectionTopClass}>
        <h2 className={cfg.sectionHeadingClass}>Key Projects</h2>
        <div className={cfg.entrySpacingClass}>
          {validProjects.map((proj, idx) => (
            <div key={proj.id || idx}>
              <div className="mb-0.5">
                <span className="font-bold text-[#141414]">
                  {proj.name?.trim() || "Project"}
                </span>
                {proj.techStack?.trim() && (
                  <span className="italic text-[#4A473F] text-[9.5px]">
                    {"  |  "}
                    {proj.techStack.trim()}
                  </span>
                )}
              </div>
              {proj.bullets?.filter((b) => b.trim()).length > 0 && (
                <ul className={`list-disc ml-4 pl-1 space-y-0.5 ${cfg.bodyTextClass}`}>
                  {proj.bullets
                    .filter((b) => b.trim())
                    .map((bullet, bIdx) => (
                      <li key={bIdx} className="leading-snug">
                        {bullet}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null;

  const renderSkills = () => {
    const cleanSkills = (skills ?? []).map((s) => s.trim()).filter(Boolean);
    if (!cleanSkills.length) return null;
    const hasCategories = cleanSkills.some((s) => /^[^:]{2,32}:\s+\S/.test(s));

    return (
      <section className={cfg.sectionTopClass}>
        <h2 className={cfg.sectionHeadingClass}>Technical Skills</h2>
        {hasCategories ? (
          <div className={`space-y-0.5 ${cfg.bodyTextClass}`}>
            {cleanSkills.map((line, i) => {
              const colonIdx = line.indexOf(":");
              if (colonIdx > 0 && colonIdx <= 32) {
                return (
                  <p key={i} className="leading-snug">
                    <span className="font-bold text-[#141414]">
                      {line.slice(0, colonIdx + 1)}
                    </span>{" "}
                    {line.slice(colonIdx + 1).trim()}
                  </p>
                );
              }
              return (
                <p key={i} className="leading-snug">
                  {line}
                </p>
              );
            })}
          </div>
        ) : (
          <p className={`${cfg.bodyTextClass} leading-snug`}>{cleanSkills.join(", ")}</p>
        )}
      </section>
    );
  };

  const renderCertifications = () =>
    validCerts.length > 0 ? (
      <section className={cfg.sectionTopClass}>
        <h2 className={cfg.sectionHeadingClass}>Certifications</h2>
        <ul className={`list-disc ml-4 pl-1 space-y-0.5 ${cfg.bodyTextClass}`}>
          {validCerts.map((cert, idx) => (
            <li key={cert.id || idx}>
              <span className="font-bold text-[#141414]">{cert.name}</span>
              {cert.issuer ? ` - ${cert.issuer}` : ""}
              {cert.date ? ` (${cert.date})` : ""}
            </li>
          ))}
        </ul>
      </section>
    ) : null;

  const renderCustomSections = () =>
    validCustomSections.map((sec, idx) => (
      <section key={sec.id || idx} className={cfg.sectionTopClass}>
        <h2 className={cfg.sectionHeadingClass}>{sec.title.trim()}</h2>
        <ul className={`list-disc ml-4 pl-1 space-y-0.5 ${cfg.bodyTextClass}`}>
          {sec.items
            .filter((item) => item.trim())
            .map((item, iIdx) => (
              <li key={iIdx} className="leading-snug">
                {item.trim()}
              </li>
            ))}
        </ul>
      </section>
    ));

  return (
    <article className={cfg.containerClass}>
      <header className={cfg.headerWrapClass}>
        <h1 className={cfg.nameClass}>{contactInfo?.fullName?.trim() || "Your Full Name"}</h1>
        {contactItems.length > 0 && (
          <p className={cfg.contactClass}>
            {contactItems.map((item, idx) => (
              <React.Fragment key={`${item}-${idx}`}>
                {idx > 0 && <span className="text-[#9E9A90]">|</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </p>
        )}
      </header>

      {renderSummary()}
      {sectionOrder === "academic" ? (
        <>
          {renderEducation()}
          {renderExperience()}
          {renderProjects()}
          {renderSkills()}
          {renderCertifications()}
        </>
      ) : (
        <>
          {renderExperience()}
          {renderProjects()}
          {renderSkills()}
          {renderEducation()}
          {renderCertifications()}
        </>
      )}
      {renderCustomSections()}
    </article>
  );
}
