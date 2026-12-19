// A writing checklist for coaching, independent of PDF parsing and hiring decisions.
export function resumeEvidence(entries: Array<{ bullets?: string[] }>) {
  const bullets = [...new Set(entries.flatMap(entry =>
    Array.isArray(entry?.bullets) ? entry.bullets : []
  ).filter(b => typeof b === "string" && b.trim()).map(b => b.trim().toLowerCase()))];

  const criteria = [
    { label: "Personal contribution", pattern: /\b(built|created|developed|designed|implemented|wrote|led|delivered|analyzed|managed|tested|fixed|automated|optimized|reduced|improved|deployed|integrated|migrated|maintained|refactored|resolved|configured|launched|debugged|trained|coordinated|supported|documented|produced|researched|validated|streamlined)\b/,
      tip: "Identify what you personally built, changed or investigated." },
    { label: "Method or decision", pattern: /\b(using|through|via|with|by|instead of|because|based on)\s+\S+/,
      tip: "Explain the approach or tool you chose and why." },
    { label: "Result or verification", pattern: /\b(reduced|improved|increased|decreased|saved|enabled|prevented|eliminated|verified|validated|confirmed|passed|resulting in|leading to|so that|allowing|cut|lowered|achieved|measured)\s+\S+/,
      tip: "Describe an observable outcome or how you verified the change. Only include numbers you can explain." }
  ];
  const checks = criteria.map(({ label, pattern, tip }) => ({
    label, tip, matches: bullets.filter(b => b.split(/\s+/).length >= 4 && pattern.test(b)).length
  }));
  const score = bullets.length ? Math.round(100 * checks.reduce((n, c) => n + c.matches, 0) /
    (bullets.length * checks.length)) : null;
  return { score, count: bullets.length, checks };
}
