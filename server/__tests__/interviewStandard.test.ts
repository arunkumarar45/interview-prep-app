import { validateQuiz, hasResumeEvidence } from "../lib/interviewStandard";
import { resumeEvidence } from "../lib/resumeEvidence";

const question = {
  type: "mcq", question: "Which SQL join keeps every customer even without an order?",
  options: ["Inner", "Left from customers", "Cross", "Right from customers"],
  correct: 1, explanation: "A left join keeps unmatched customers. An inner join drops them."
};

test("valid quiz receives sequential identifiers", () => {
  expect(validateQuiz([question], 1)).toEqual([{ ...question, id: 1 }]);
});
test("rejects partial batches and repeated questions", () => {
  expect(validateQuiz([question], 2)).toEqual([]);
  expect(validateQuiz([question, { ...question, question: question.question.toUpperCase() }], 2)).toEqual([]);
});
test.each([
  { options: ["A", "B", " a ", "C"] }, { options: ["A", "B", "C", " "] },
  { correct: 1.5 }, { correct: 4 }, { explanation: " " }
])("rejects malformed MCQ %j", override => {
  expect(validateQuiz([{ ...question, ...override }], 1)).toEqual([]);
});
test("resume quotes allow line wrapping and reject unsupported claims", () => {
  const text = "Built an API using\nPostgreSQL";
  expect(hasResumeEvidence(text, [{ snippet: "using PostgreSQL" }])).toBe(true);
  expect(hasResumeEvidence(text, [{ snippet: "Built an API" }, { snippet: "using Redis" }])).toBe(false);
  expect(hasResumeEvidence(text, [])).toBe(false);
});
test("evidence checklist accepts student work without invented numbers", () => {
  const bullet = "Built a booking form using React and prevented duplicate submissions";
  expect(resumeEvidence([{ bullets: [bullet, bullet] }])).toMatchObject({ score: 100, count: 1 });
  expect(resumeEvidence([{ bullets: ["Worked on the team project"] }]).score).toBe(0);
  expect(resumeEvidence([]).score).toBeNull();
});
