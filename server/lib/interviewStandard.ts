export const standard = `Use a typical early-career job interview as the baseline. Match explicit experience and the supplied subject.
Easy: apply a fundamental to a concrete example. Medium: reason through one common workplace decision or bug.
Hard: add one realistic constraint or trade-off. Stay within a normal interview even for strong candidates.
Avoid trivia, trick wording, obscure internals, puzzle traps and unsupported assumptions about scale or seniority.
Keep descriptions direct, specific and free of jargon unrelated to the task.`;

export const quizStandard = standard + `
Test one skill per question. Use a short realistic scenario, enough information to decide and exactly one defensible answer.
Use plausible distractors based on common mistakes, similar in length and specificity. Vary the correct position.
Use distinct situations. In 1-3 short sentences explain why the answer works and why the closest alternative fails.`;

export const grading = `Grade as in a normal job interview at the scope of the question. Assess communication by clarity, organization and relevance of the transcript. Never infer or score accent, pronunciation, vocal tone or speaking speed. Ignore obvious transcription artifacts. Credit equivalent wording and valid alternatives.
A clear, correct, concise answer can earn full marks. Do not require extra topics, jargon or invented metrics.
Use 90-100 for a sound complete response, 70-89 for a correct core with minor gaps, 40-69 for partial reasoning,
and below 40 for missing or fundamentally wrong answers. Give specific, brief feedback based on what was said.`;

const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

export function validateQuiz<T extends { question: string; options?: string[]; correct: number; type: string; explanation?: string }>(
  questions: T[], count: number
) {
  if (!Array.isArray(questions) || questions.length !== count) return [];
  const seen = new Set<string>();
  for (const q of questions) {
    if (!q || q.type !== "mcq" || typeof q.question !== "string" || !q.question.trim() ||
        typeof q.explanation !== "string" || !q.explanation.trim() ||
        !Array.isArray(q.options) || q.options.length !== 4 ||
        !q.options.every((v: unknown) => typeof v === "string" && v.trim()) ||
        new Set(q.options.map(normalize)).size !== 4 ||
        !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) return [];
    const key = normalize(q.question);
    if (seen.has(key)) return [];
    seen.add(key);
  }
  return questions.map((q, i) => ({ ...q, id: i + 1 }));
}

export function hasResumeEvidence(text: string, evidence?: Array<{ snippet: string }>) {
  const resume = normalize(text);
  return !!evidence?.length && evidence.every(item =>
    typeof item?.snippet === "string" && normalize(item.snippet).length >= 5 &&
    resume.includes(normalize(item.snippet))
  );
}
