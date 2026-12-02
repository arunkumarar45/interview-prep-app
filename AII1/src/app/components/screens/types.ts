export type Screen =
  | "landing"
  | "auth"
  | "dashboard"
  | "quiz-select"
  | "quiz-progress"
  | "quiz-results"
  | "interview-setup"
  | "interview-live"
  | "interview-feedback"
  | "interview-summary"
  | "project-upload"
  | "project-results"
  | "project-question-practice"
  | "project-pitch-practice"
  | "history"
  | "profile"
  | "settings"
  | "resume-home"
  | "resume-upload"
  | "resume-gallery"
  | "resume-editor"
  | "help"
  | "reset-password"
  | "seo-mock-interview"
  | "seo-resume-analyzer"
  | "seo-technical-practice"
  | "seo-project-defense";

export interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  type: "mcq" | "text";
  options?: string[];
  correct: number;
  explanation: string;
}

export interface TechnicalFeedbackObject {
  strengths?: string[];
  missing?: string[];
  incorrect?: string[];
  expected?: string[];
}

export interface EvaluationResult {
  overallScore?: number;
  technicalScore: number;
  communicationScore: number;
  feedback: string[] | TechnicalFeedbackObject;
  fillerWords?: Array<{ word: string; count: number }>;
  // Technical evaluator details
  dimensions?: Record<string, number>;
  coveredConcepts?: string[];
  missingConcepts?: string[];
  incorrectConcepts?: string[];
  misconceptions?: Array<{ belief: string; correction: string }>;
  betterAnswerOutline?: string;
  strongInterviewAnswer?: string;
  followUpQuestion?: string;
  // HR evaluator details
  starStructure?: {
    situation: boolean;
    task: boolean;
    action: boolean;
    result: boolean;
  };
  vagueClaimsDetected?: string[];
  suggestedFollowUp?: string;
  improvedAnswerOutline?: string;
}

export interface TranscriptEntry extends EvaluationResult {
  question: string;
  answer: string;
}

export interface ProjectAnalysis {
  sourceLabel?: string;
  repoName?: string;
  summary: string;
  stack: string[];
  pitch: string;
  interviewQuestions: string[];
  fileStructure?: string[];
  importantFiles?: Array<{ file: string; role: string }>;
  mainDataFlow?: string[];
  securityObservations?: string[];
  potentialIssues?: string[];
  contributionQuestions?: string[];
  _meta?: {
    isTruncated?: boolean;
    analyzedFileCount?: number;
    verifiedQuestions?: number;
    droppedQuestions?: number;
    truncationWarning?: string | null;
  };
  knowledgeModel?: {
    languages?: string[];
    frameworks?: string[];
    hasTests?: boolean;
    hasCICD?: boolean;
    hasDocker?: boolean;
    primaryPattern?: string;
    apiEndpoints?: string[];
    databaseTables?: string[];
  };
  questionsWithEvidence?: Array<{
    question: string;
    difficulty: "easy" | "medium" | "hard";
    competency: string;
    expectedAnswer: string[];
    sourceEvidence: Array<{
      file: string;
      snippet: string;
    }>;
  }>;
}
