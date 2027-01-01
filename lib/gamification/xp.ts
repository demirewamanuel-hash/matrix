import type {
  ExamCompletion,
  GradedAnswer,
  TopicCompletion,
} from "@/lib/gamification/learning-activity";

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

export function calculateXpBreakdown(
  topicCompletions: readonly TopicCompletion[],
  examCompletions: readonly ExamCompletion[],
  gradedAnswers: readonly GradedAnswer[],
): XpBreakdown {
  const seenQuestions = new Set<string>();
  let questionsXp = 0;

  for (const answer of gradedAnswers) {
    const questionKey = `${answer.contentId}:${answer.questionId}`;
    const isFirstGradedAttempt = !seenQuestions.has(questionKey);
    seenQuestions.add(questionKey);

    if (isFirstGradedAttempt) {
      questionsXp += answer.correct
        ? XP_RULES.firstCorrectAnswer
        : XP_RULES.firstIncorrectAnswer;
    } else {
      questionsXp += answer.correct
        ? XP_RULES.repeatCorrectAnswer
        : XP_RULES.repeatIncorrectAnswer;
    }
  }

  const uniqueExams = new Set(examCompletions.map((exam) => exam.examId));
  const uniqueTopics = new Set(topicCompletions.map((topic) => topic.contentId));

  const topics = uniqueTopics.size * XP_RULES.topicCompleted;
  const exams = uniqueExams.size * XP_RULES.examCompleted;

  return {
    total: topics + questionsXp + exams,
    topics,
    questions: questionsXp,
    exams,
    topicsCompleted: uniqueTopics.size,
    examsCompleted: uniqueExams.size,
    gradedAnswers: gradedAnswers.length,
  };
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
