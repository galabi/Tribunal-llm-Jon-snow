export const VERDICTS = ["JUSTIFIED", "NOT JUSTIFIED"] as const;
export type Verdict = (typeof VERDICTS)[number];
export type Side = "defense" | "prosecution";

export const PROFILE_FIELDS = [
  "archetype", "task", "background", "values", "keyEvidence",
  "howToArgue", "mustAdmit", "blindSpots", "tone", "mustNot",
] as const;

export type Advocate = { name: string; side: Side } & Partial<
  Record<(typeof PROFILE_FIELDS)[number], string>
>;

export type TrialCase = {
  id: string;
  title: string;
  sourceMaterial: string;
  defendant: string;
  subject: string;
  whatHappened?: string;
  question: string;
  agreedFacts: string[];
  openQuestions: { category: string; question: string }[];
  evidenceRules: string[];
  disallowedEvidence: string[];
  judgeNote?: string;
  advocates: Advocate[];
};

export type Argument = {
  position: string;
  points: string[];
  objection: string;
  answer: string;
  doubt: string;
  closing: string;
};

export type Ruling = {
  verdict: Verdict;
  principle: string;
  reasons: string[];
  objection: string;
  answer: string;
  doubt: string;
};

export type Status = "queued" | "running" | "waiting" | "done" | "failed";

export type RoleResult = {
  role: string;
  kind: "advocate" | "judge";
  name: string;
  side?: Side;
  status: Status;
  output?: Argument | Ruling;
  error?: string;
};

export type Trial = {
  id: string;
  createdAt: string;
  status: "running" | "done" | "failed";
  model: string;
  case: TrialCase;
  roles: RoleResult[];
};
