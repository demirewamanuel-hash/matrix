import type {
  ExamCompletion,
  GradedAnswer,
  TopicCompletion,
} from "@/lib/gamification/learning-activity";
import { isoToLocalDayKey } from "@/lib/gamification/time";

/*
 * XP is always derived from graded learning activity, never stored as a
 * separate counter. First-time answers are worth more than repeats so
 * redoing the same easy question cannot inflate progress.
 */
export const XP_RULES = {
  topicCompleted: 50,
  examCompleted: 40,
  firstCorrectAnswer: 10,
  firstIncorrectAnswer: 3,
  repeatCorrectAnswer: 3,
  repeatIncorrectAnswer: 1,
} as const;

export type XpBreakdown = {
  total: number;
  topics: number;
  questions: number;
  exams: number;
  topicsCompleted: number;
  examsCompleted: number;
  gradedAnswers: number;
};

type XpContribution = {
  kind: "topic" | "exam" | "question";
  at: string;
  amount: number;
};

/*
 * Inputs are expected in chronological order (as produced by the activity
 * collectors) so the first graded answer and first completion receive the XP.
 */
function collectXpContributions(
  topicCompletions: readonly TopicCompletion[],
  examCompletions: readonly ExamCompletion[],
  gradedAnswers: readonly GradedAnswer[],
): XpContribution[] {
  const contributions: XpContribution[] = [];

  const seenQuestions = new Set<string>();
  for (const answer of gradedAnswers) {
    const questionKey = `${answer.contentId}:${answer.questionId}`;
    const isFirstGradedAttempt = !seenQuestions.has(questionKey);
    seenQuestions.add(questionKey);

    const amount = isFirstGradedAttempt
      ? answer.correct
        ? XP_RULES.firstCorrectAnswer
        : XP_RULES.firstIncorrectAnswer
      : answer.correct
        ? XP_RULES.repeatCorrectAnswer
        : XP_RULES.repeatIncorrectAnswer;

    contributions.push({ kind: "question", at: answer.at, amount });
  }

  const seenTopics = new Set<string>();
  for (const topic of topicCompletions) {
    if (seenTopics.has(topic.contentId)) continue;
    seenTopics.add(topic.contentId);
    contributions.push({
      kind: "topic",
      at: topic.completedAt,
      amount: XP_RULES.topicCompleted,
    });
  }

  const seenExams = new Set<string>();
  for (const exam of examCompletions) {
    if (seenExams.has(exam.examId)) continue;
    seenExams.add(exam.examId);
    contributions.push({
      kind: "exam",
      at: exam.completedAt,
      amount: XP_RULES.examCompleted,
    });
  }

  return contributions;
}

export function calculateXpBreakdown(
  topicCompletions: readonly TopicCompletion[],
  examCompletions: readonly ExamCompletion[],
  gradedAnswers: readonly GradedAnswer[],
): XpBreakdown {
  const totals = { topic: 0, exam: 0, question: 0 };
  for (const contribution of collectXpContributions(
    topicCompletions,
    examCompletions,
    gradedAnswers,
  )) {
    totals[contribution.kind] += contribution.amount;
  }

  return {
    total: totals.topic + totals.question + totals.exam,
    topics: totals.topic,
    questions: totals.question,
    exams: totals.exam,
    topicsCompleted: new Set(topicCompletions.map((topic) => topic.contentId))
      .size,
    examsCompleted: new Set(examCompletions.map((exam) => exam.examId)).size,
    gradedAnswers: gradedAnswers.length,
  };
}

/*
 * Same XP rules as calculateXpBreakdown, bucketed by local calendar day so
 * weekly charts always add up to the total XP shown on the level card.
 */
export function calculateXpByDay(
  topicCompletions: readonly TopicCompletion[],
  examCompletions: readonly ExamCompletion[],
  gradedAnswers: readonly GradedAnswer[],
): Map<string, number> {
  const xpByDay = new Map<string, number>();

  for (const contribution of collectXpContributions(
    topicCompletions,
    examCompletions,
    gradedAnswers,
  )) {
    const dayKey = isoToLocalDayKey(contribution.at);
    if (!dayKey) continue;

    xpByDay.set(dayKey, (xpByDay.get(dayKey) ?? 0) + contribution.amount);
  }

  return xpByDay;
}

const LEVEL_TITLES = [
  "Beginner",
  "Learner",
  "Practitioner",
  "Achiever",
  "Scholar",
  "Strategist",
  "Specialist",
  "Master",
  "Expert",
  "Grandmaster",
] as const;

/* Level 1 starts at 0 XP and each level costs 100 XP more than the previous. */
export function xpThresholdForLevel(level: number): number {
  const index = Math.max(1, level) - 1;
  return (100 * index * (index + 1)) / 2;
}

export type LevelSummary = {
  level: number;
  title: string;
  totalXp: number;
  levelStartXp: number;
  nextLevelXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  xpToNextLevel: number;
  progressPercent: number;
};

export function summarizeLevel(totalXp: number): LevelSummary {
  const xp = Math.max(0, Math.floor(totalXp));

  let level = 1;
  while (xpThresholdForLevel(level + 1) <= xp) {
    level += 1;
  }

  const levelStartXp = xpThresholdForLevel(level);
  const nextLevelXp = xpThresholdForLevel(level + 1);
  const xpForNextLevel = nextLevelXp - levelStartXp;
  const xpIntoLevel = xp - levelStartXp;
  const progressPercent =
    xpForNextLevel > 0
      ? Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100))
      : 0;

  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    totalXp: xp,
    levelStartXp,
    nextLevelXp,
    xpIntoLevel,
    xpForNextLevel,
    xpToNextLevel: Math.max(0, nextLevelXp - xp),
    progressPercent,
  };
}
