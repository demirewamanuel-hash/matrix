import assert from "node:assert/strict";
import test from "node:test";

import { buildAchievements } from "@/lib/gamification/achievements";
import { summarizeDailyGoals } from "@/lib/gamification/daily-goals";
import {
  collectExamCompletions,
  collectGradedAnswers,
  collectPerfectCompletions,
  collectTopicCompletions,
} from "@/lib/gamification/learning-activity";
import {
  ACHIEVEMENT_DEFINITIONS,
  DAILY_GOAL_LIMITS,
  DEFAULT_DAILY_GOAL_TARGETS,
  GAMIFICATION_RULES_VERSION,
  LEVEL_TITLES,
  XP_RULES,
  isExamCompleted,
  isTopicCompleted,
  xpThresholdForLevel,
} from "@/lib/gamification/rules";
import { summarizeStreak } from "@/lib/gamification/streak";
import { calculateXpBreakdown, summarizeLevel } from "@/lib/gamification/xp";
import type {
  AnswerFeedback,
  AttemptResult,
  QuizAttempt,
  ReviewItem,
} from "@/types/attempt";

function localIso(
  year: number,
  month: number,
  day: number,
  hour = 10,
  minute = 0,
): string {
  return new Date(year, month - 1, day, hour, minute).toISOString();
}

const OPTIONS = [
  { id: "a", label: "A", text: "Option A" },
  { id: "b", label: "B", text: "Option B" },
  { id: "c", label: "C", text: "Option C" },
  { id: "d", label: "D", text: "Option D" },
] as const;

function feedbackFor(correct: boolean): AnswerFeedback {
  return {
    selectedOptionId: correct ? "a" : "b",
    correctOptionId: "a",
    isCorrect: correct,
    explanation: "Explanation.",
  };
}

function makeResult(
  questionIds: readonly string[],
  answers: Record<string, boolean | null>,
): AttemptResult {
  const review: ReviewItem[] = questionIds.map((questionId, index) => {
    const correct = answers[questionId] ?? null;

    return {
      questionId,
      position: index + 1,
      text: `Question ${questionId}`,
      options: OPTIONS.map((option) => ({ ...option })),
      selectedOptionId: correct === null ? null : correct ? "a" : "b",
      correctOptionId: "a",
      isCorrect: correct,
      earnedMarks: correct === true ? 1 : 0,
      totalMarks: 1,
      explanation: "Explanation.",
    };
  });

  const correctCount = review.filter((item) => item.isCorrect === true).length;
  const incorrectCount = review.filter((item) => item.isCorrect === false).length;
  const unansweredCount = review.filter((item) => item.isCorrect === null).length;
  const totalQuestions = review.length;

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    earnedMarks: correctCount,
    totalMarks: totalQuestions,
    percentage:
      totalQuestions > 0
        ? Math.round((correctCount / totalQuestions) * 1000) / 10
        : 0,
    timeTakenSeconds: 60,
    review,
  };
}

type AttemptInput = {
  id?: string;
  contentId?: string;
  questionIds?: string[];
  answers?: Record<string, boolean | null>;
  feedback?: Record<string, AnswerFeedback>;
  status?: QuizAttempt["status"];
  startedAt?: string;
  submittedAt?: string | null;
  rulesVersion?: number | null;
};

function makeAttempt(mode: QuizAttempt["mode"], input: AttemptInput = {}): QuizAttempt {
  const questionIds = input.questionIds ?? ["q1", "q2"];
  const status = input.status ?? "completed";
  const submittedAt =
    input.submittedAt === undefined
      ? localIso(2026, 1, 5, 10)
      : input.submittedAt;
  const startedAt = input.startedAt ?? localIso(2026, 1, 5, 9);
  const result =
    status === "completed" ? makeResult(questionIds, input.answers ?? {}) : null;

  const attempt: QuizAttempt = {
    id: input.id ?? `${mode}-1`,
    mode,
    contentId: input.contentId ?? (mode === "exam" ? "exam-1" : "topic-1"),
    contentTitle: mode === "exam" ? "Exam One" : "Topic One",
    subjectId: "math",
    status,
    questionOrder: questionIds.map((questionId) => ({
      questionId,
      optionIds: ["a", "b", "c", "d"],
    })),
    answers: Object.fromEntries(
      questionIds.map((questionId) => {
        const correct = input.answers?.[questionId] ?? null;
        return [questionId, correct === null ? null : correct ? "a" : "b"];
      }),
    ),
    feedback: input.feedback ?? {},
    markedQuestions: [],
    visitedQuestions: questionIds[0] ? [questionIds[0]] : [],
    currentQuestionIndex: 0,
    settings: { shuffleQuestions: false, shuffleOptions: false },
    durationMinutes: mode === "exam" ? 60 : null,
    startedAt,
    deadlineAt: mode === "exam" ? localIso(2026, 1, 5, 10) : null,
    submittedAt,
    result,
  };

  if (input.rulesVersion !== null) {
    attempt.rulesVersion = input.rulesVersion ?? GAMIFICATION_RULES_VERSION;
  }

  return attempt;
}

function makeStudyAttempt(input: AttemptInput = {}): QuizAttempt {
  return makeAttempt("study", input);
}

function makeExamAttempt(input: AttemptInput = {}): QuizAttempt {
  return makeAttempt("exam", input);
}

function xpOf(attempts: QuizAttempt[]) {
  return calculateXpBreakdown(
    collectTopicCompletions(attempts),
    collectExamCompletions(attempts),
    collectGradedAnswers(attempts, []),
  );
}

test("published XP amounts, goal limits and achievement list match the rules", () => {
  assert.equal(GAMIFICATION_RULES_VERSION, 2);
  assert.deepEqual(XP_RULES, {
    topicCompleted: 50,
    examCompleted: 40,
    firstCorrectAnswer: 10,
    firstIncorrectAnswer: 3,
    repeatCorrectAnswer: 3,
    repeatIncorrectAnswer: 1,
  });
  assert.deepEqual(DEFAULT_DAILY_GOAL_TARGETS, { questions: 10, topics: 1 });
  assert.deepEqual(DAILY_GOAL_LIMITS, {
    questions: { min: 1, max: 100 },
    topics: { min: 1, max: 10 },
  });
  assert.deepEqual(
    ACHIEVEMENT_DEFINITIONS.map((item) => [item.id, item.target]),
    [
      ["first-topic", 1],
      ["ten-questions", 10],
      ["streak-5", 5],
      ["ten-topics", 10],
      ["hundred-questions", 100],
      ["perfect-score", 1],
    ],
  );
});

test("levels start at the documented thresholds and cap the title at Grandmaster", () => {
  const expectedThresholds = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];

  expectedThresholds.forEach((threshold, index) => {
    assert.equal(xpThresholdForLevel(index + 1), threshold);
  });
  assert.equal(xpThresholdForLevel(11), 5500);
  assert.equal(LEVEL_TITLES.length, 10);

  const level1 = summarizeLevel(0);
  assert.equal(level1.level, 1);
  assert.equal(level1.title, "Beginner");
  assert.equal(level1.xpToNextLevel, 100);
  assert.equal(level1.progressPercent, 0);

  const almostLevel2 = summarizeLevel(99);
  assert.equal(almostLevel2.level, 1);
  assert.equal(almostLevel2.progressPercent, 99);

  const level2 = summarizeLevel(100);
  assert.equal(level2.level, 2);
  assert.equal(level2.title, "Learner");
  assert.equal(level2.levelStartXp, 100);
  assert.equal(level2.nextLevelXp, 300);
  assert.equal(level2.xpForNextLevel, 200);

  assert.equal(summarizeLevel(4500).level, 10);
  assert.equal(summarizeLevel(4500).title, "Grandmaster");

  const beyond = summarizeLevel(10000);
  assert.ok(beyond.level > 10);
  assert.equal(beyond.title, "Grandmaster");
});

test("an empty topic submission neither completes the topic nor awards XP", () => {
  const attempt = makeStudyAttempt({ answers: {} });

  assert.equal(isTopicCompleted(attempt), false);
  assert.equal(collectTopicCompletions([attempt]).length, 0);
  assert.equal(collectGradedAnswers([attempt], []).length, 0);
  assert.equal(collectPerfectCompletions([attempt]).length, 0);
  assert.deepEqual(xpOf([attempt]), {
    total: 0,
    topics: 0,
    questions: 0,
    exams: 0,
    topicsCompleted: 0,
    examsCompleted: 0,
    gradedAnswers: 0,
  });

  const goals = summarizeDailyGoals([attempt], [], new Date(2026, 0, 5, 12));
  assert.equal(goals.questions.completed, 0);
  assert.equal(goals.topics.completed, 0);
  assert.equal(goals.allMet, false);
});

test("topics completed before rule version 2 stay completed", () => {
  const legacy = makeStudyAttempt({ answers: {}, rulesVersion: null });

  assert.equal(legacy.rulesVersion, undefined);
  assert.equal(isTopicCompleted(legacy), true);
  assert.equal(collectTopicCompletions([legacy]).length, 1);
  assert.equal(xpOf([legacy]).total, XP_RULES.topicCompleted);
});

test("completing a topic requires every question answered and awards topic XP once", () => {
  const partial = makeStudyAttempt({ id: "partial", answers: { q1: true } });
  assert.equal(isTopicCompleted(partial), false);
  assert.equal(xpOf([partial]).topics, 0);

  const firstFull = makeStudyAttempt({
    id: "full-1",
    questionIds: ["q1", "q2"],
    answers: { q1: true, q2: false },
    submittedAt: localIso(2026, 1, 5, 10),
  });

  const firstBreakdown = xpOf([firstFull]);
  assert.equal(firstBreakdown.topics, XP_RULES.topicCompleted);
  assert.equal(
    firstBreakdown.questions,
    XP_RULES.firstCorrectAnswer + XP_RULES.firstIncorrectAnswer,
  );
  assert.equal(
    firstBreakdown.total,
    XP_RULES.topicCompleted + XP_RULES.firstCorrectAnswer + XP_RULES.firstIncorrectAnswer,
  );
  assert.equal(firstBreakdown.topicsCompleted, 1);

  const repeatFull = makeStudyAttempt({
    id: "full-2",
    questionIds: ["q1", "q2"],
    answers: { q1: true, q2: false },
    submittedAt: localIso(2026, 1, 5, 11),
  });

  const repeatBreakdown = xpOf([firstFull, repeatFull]);
  assert.equal(repeatBreakdown.topicsCompleted, 1);
  assert.equal(repeatBreakdown.topics, XP_RULES.topicCompleted);
  assert.equal(
    repeatBreakdown.questions,
    firstBreakdown.questions +
      XP_RULES.repeatCorrectAnswer +
      XP_RULES.repeatIncorrectAnswer,
  );
});

test("re-checking the same question in one attempt is counted once", () => {
  const attempt = makeStudyAttempt({
    status: "in_progress",
    submittedAt: null,
    answers: { q1: true },
    feedback: { q1: feedbackFor(true) },
  });

  const events = [
    {
      type: "question-answered" as const,
      attemptId: attempt.id,
      questionId: "q1",
      subjectId: "math",
      contentId: "topic-1",
      mode: "study" as const,
      correct: true,
      answeredAt: localIso(2026, 1, 5, 9, 30),
    },
    {
      type: "question-answered" as const,
      attemptId: attempt.id,
      questionId: "q1",
      subjectId: "math",
      contentId: "topic-1",
      mode: "study" as const,
      correct: true,
      answeredAt: localIso(2026, 1, 5, 9, 45),
    },
  ];

  const graded = collectGradedAnswers([attempt], events);
  assert.equal(graded.length, 1);
  assert.equal(graded[0].at, events[0].answeredAt);
  assert.equal(xpOf([attempt]).questions, XP_RULES.firstCorrectAnswer);

  const duplicateAttempts = collectTopicCompletions([attempt, attempt]);
  assert.equal(duplicateAttempts.length, 0);
});

test("selecting an option without checking or submitting earns nothing", () => {
  const attempt = makeStudyAttempt({
    status: "in_progress",
    submittedAt: null,
    answers: { q1: true, q2: false },
  });

  const graded = collectGradedAnswers([attempt], []);
  assert.equal(graded.length, 0);
  assert.equal(xpOf([attempt]).total, 0);

  const streak = summarizeStreak(graded, new Date(2026, 0, 5, 12));
  assert.equal(streak.currentStreak, 0);
  assert.equal(streak.studiedToday, false);

  const goals = summarizeDailyGoals([attempt], graded, new Date(2026, 0, 5, 12));
  assert.equal(goals.questions.completed, 0);
  assert.equal(goals.topics.completed, 0);
});

test("a checked practice answer counts as a graded answer, daily goal question and study day", () => {
  const at = localIso(2026, 1, 5, 9, 30);
  const attempt = makeStudyAttempt({
    status: "in_progress",
    submittedAt: null,
    answers: { q1: true },
    feedback: { q1: feedbackFor(true) },
    startedAt: localIso(2026, 1, 5, 9),
  });
  const events = [
    {
      type: "question-answered" as const,
      attemptId: attempt.id,
      questionId: "q1",
      subjectId: "math",
      contentId: "topic-1",
      mode: "study" as const,
      correct: true,
      answeredAt: at,
    },
  ];

  const graded = collectGradedAnswers([attempt], events);
  assert.equal(graded.length, 1);
  assert.equal(xpOf([attempt]).questions, XP_RULES.firstCorrectAnswer);

  const now = new Date(2026, 0, 5, 12);
  const goals = summarizeDailyGoals([attempt], graded, now);
  assert.equal(goals.questions.completed, 1);
  assert.equal(goals.topics.completed, 0);

  const streak = summarizeStreak(graded, now);
  assert.equal(streak.currentStreak, 1);
  assert.equal(streak.studiedToday, true);
});

test("daily goals count distinct questions and qualifying topics per local day", () => {
  const first = makeStudyAttempt({
    id: "day-1-a",
    questionIds: ["q1", "q2"],
    answers: { q1: true, q2: true },
    submittedAt: localIso(2026, 1, 5, 10),
  });
  const second = makeStudyAttempt({
    id: "day-1-b",
    questionIds: ["q1", "q3"],
    answers: { q1: true, q3: false },
    submittedAt: localIso(2026, 1, 5, 11),
  });
  const partial = makeStudyAttempt({
    id: "day-1-partial",
    contentId: "topic-2",
    questionIds: ["q1", "q2"],
    answers: { q1: true },
    submittedAt: localIso(2026, 1, 5, 11, 30),
  });
  const nextDay = makeStudyAttempt({
    id: "day-2-a",
    contentId: "topic-2",
    questionIds: ["q1"],
    answers: { q1: true },
    submittedAt: localIso(2026, 1, 6, 9),
  });

  const attempts = [first, second, partial, nextDay];
  const graded = collectGradedAnswers(attempts, []);

  // Four different questions were graded: q1-q3 in topic-1 and q1 in the
  // partial topic-2 submission. Re-answering topic-1:q1 in a second attempt
  // still counts once, and the partial topic does not complete.
  const day1 = summarizeDailyGoals(attempts, graded, new Date(2026, 0, 5, 22), {
    questions: 4,
    topics: 1,
  });
  assert.equal(day1.questions.completed, 4);
  assert.equal(day1.topics.completed, 1);
  assert.equal(day1.allMet, true);

  const day1Strict = summarizeDailyGoals(attempts, graded, new Date(2026, 0, 5, 22), {
    questions: 5,
    topics: 1,
  });
  assert.equal(day1Strict.questions.met, false);
  assert.equal(day1Strict.allMet, false);

  const day2 = summarizeDailyGoals(attempts, graded, new Date(2026, 0, 6, 12), {
    questions: 1,
    topics: 2,
  });
  assert.equal(day2.questions.completed, 1);
  assert.equal(day2.topics.completed, 1);
  assert.equal(day2.allMet, false);

  const day3 = summarizeDailyGoals(attempts, graded, new Date(2026, 0, 7, 12));
  assert.equal(day3.questions.completed, 0);
  assert.equal(day3.topics.completed, 0);
});

test("streaks count consecutive study days, survive an unfinished today, and reset after a missed day", () => {
  const days = [5, 6, 7].map((day) =>
    makeStudyAttempt({
      id: `streak-${day}`,
      contentId: `topic-${day}`,
      questionIds: ["q1"],
      answers: { q1: true },
      submittedAt: localIso(2026, 1, day, 18),
    }),
  );
  const graded = collectGradedAnswers(days, []);

  const onLastDay = summarizeStreak(graded, new Date(2026, 0, 7, 20));
  assert.equal(onLastDay.currentStreak, 3);
  assert.equal(onLastDay.bestStreak, 3);
  assert.equal(onLastDay.studiedToday, true);

  const nextMorning = summarizeStreak(graded, new Date(2026, 0, 8, 8));
  assert.equal(nextMorning.currentStreak, 3);
  assert.equal(nextMorning.studiedToday, false);

  const afterMissedDay = summarizeStreak(graded, new Date(2026, 0, 9, 9));
  assert.equal(afterMissedDay.currentStreak, 0);
  assert.equal(afterMissedDay.bestStreak, 3);

  const zeroAnswerAttempt = makeStudyAttempt({
    id: "zero-answer",
    contentId: "topic-9",
    answers: {},
    submittedAt: localIso(2026, 1, 9, 10),
  });
  const withEmpty = collectGradedAnswers([...days, zeroAnswerAttempt], []);
  assert.equal(summarizeStreak(withEmpty, new Date(2026, 0, 9, 12)).studiedToday, false);
});

test("exam completion requires at least one answer, awards 40 XP once, and retakes earn question XP only", () => {
  const blank = makeExamAttempt({ id: "exam-blank", answers: {} });
  assert.equal(isExamCompleted(blank), false);
  assert.equal(collectExamCompletions([blank]).length, 0);
  assert.equal(xpOf([blank]).exams, 0);
  assert.equal(xpOf([blank]).examsCompleted, 0);

  const legacyBlank = makeExamAttempt({
    id: "exam-legacy-blank",
    answers: {},
    rulesVersion: null,
  });
  assert.equal(isExamCompleted(legacyBlank), true);

  const first = makeExamAttempt({
    id: "exam-1",
    questionIds: ["q1", "q2"],
    answers: { q1: true },
    submittedAt: localIso(2026, 1, 5, 10),
  });
  const firstBreakdown = xpOf([first]);
  assert.equal(isExamCompleted(first), true);
  assert.equal(firstBreakdown.exams, XP_RULES.examCompleted);
  assert.equal(firstBreakdown.questions, XP_RULES.firstCorrectAnswer);
  assert.equal(firstBreakdown.examsCompleted, 1);

  const retake = makeExamAttempt({
    id: "exam-2",
    questionIds: ["q1", "q2"],
    answers: { q1: true, q2: false },
    submittedAt: localIso(2026, 1, 5, 12),
  });
  const retakeBreakdown = xpOf([first, retake]);
  assert.equal(retakeBreakdown.examsCompleted, 1);
  assert.equal(retakeBreakdown.exams, XP_RULES.examCompleted);
  assert.equal(
    retakeBreakdown.questions,
    XP_RULES.firstCorrectAnswer +
      XP_RULES.repeatCorrectAnswer +
      XP_RULES.firstIncorrectAnswer,
  );
});

test("achievements unlock from their exact conditions and stay earned", () => {
  const fullTopic = makeStudyAttempt({
    id: "ach-topic",
    questionIds: ["q1", "q2"],
    answers: { q1: true, q2: true },
  });
  const partialTopic = makeStudyAttempt({
    id: "ach-partial",
    contentId: "topic-2",
    questionIds: ["q1", "q2"],
    answers: { q1: true },
  });

  const topicCompletions = collectTopicCompletions([fullTopic, partialTopic]);
  const graded = collectGradedAnswers([fullTopic, partialTopic], []);
  const streak = summarizeStreak(graded, new Date(2026, 0, 5, 12));
  const perfect = collectPerfectCompletions([fullTopic, partialTopic]);
  const achievements = buildAchievements({
    topicCompletions,
    gradedAnswers: graded,
    streak,
    perfectCompletions: perfect,
  });
  const byId = Object.fromEntries(
    achievements.map((achievement) => [achievement.id, achievement]),
  );

  assert.equal(byId["first-topic"].earned, true);
  assert.equal(byId["ten-questions"].earned, false);
  assert.equal(byId["perfect-score"].earned, true);
  assert.equal(topicCompletions.length, 1);
  assert.equal(perfect.length, 1);

  const repeatedAttempts = [1, 2].map((round) =>
    makeStudyAttempt({
      id: `round-${round}`,
      questionIds: ["q1", "q2", "q3", "q4", "q5"],
      answers: { q1: true, q2: true, q3: true, q4: true, q5: true },
      submittedAt: localIso(2026, 1, 5, 10 + round),
    }),
  );
  const repeatedGraded = collectGradedAnswers(repeatedAttempts, []);
  assert.equal(repeatedGraded.length, 10);

  const repeatedAchievements = buildAchievements({
    topicCompletions: collectTopicCompletions(repeatedAttempts),
    gradedAnswers: repeatedGraded,
    streak: summarizeStreak(repeatedGraded, new Date(2026, 0, 5, 12)),
    perfectCompletions: collectPerfectCompletions(repeatedAttempts),
  });
  const repeatedById = Object.fromEntries(
    repeatedAchievements.map((achievement) => [achievement.id, achievement]),
  );
  assert.equal(repeatedById["ten-questions"].earned, true);
  assert.equal(repeatedById["ten-topics"].earned, false);
  assert.equal(repeatedById["hundred-questions"].earned, false);

  const tenTopics = Array.from({ length: 10 }, (_, index) =>
    makeStudyAttempt({
      id: `topic-achievement-${index}`,
      contentId: `topic-${index + 1}`,
      questionIds: ["q1"],
      answers: { q1: true },
      submittedAt: localIso(2026, 1, 5, 10, index),
    }),
  );
  const tenTopicsGraded = collectGradedAnswers(tenTopics, []);
  const tenTopicsAchievements = buildAchievements({
    topicCompletions: collectTopicCompletions(tenTopics),
    gradedAnswers: tenTopicsGraded,
    streak: summarizeStreak(tenTopicsGraded, new Date(2026, 0, 5, 12)),
    perfectCompletions: collectPerfectCompletions(tenTopics),
  });
  assert.equal(
    tenTopicsAchievements.find((item) => item.id === "ten-topics")?.earned,
    true,
  );

  const hundredQuestions = Array.from({ length: 20 }, (_, index) =>
    makeStudyAttempt({
      id: `hundred-${index}`,
      contentId: "topic-1",
      questionIds: ["q1", "q2", "q3", "q4", "q5"],
      answers: { q1: true, q2: true, q3: true, q4: true, q5: true },
      submittedAt: localIso(2026, 1, 5, 10, index),
    }),
  );
  const hundredGraded = collectGradedAnswers(hundredQuestions, []);
  assert.equal(hundredGraded.length, 100);
  const hundredAchievements = buildAchievements({
    topicCompletions: collectTopicCompletions(hundredQuestions),
    gradedAnswers: hundredGraded,
    streak: summarizeStreak(hundredGraded, new Date(2026, 0, 5, 12)),
    perfectCompletions: collectPerfectCompletions(hundredQuestions),
  });
  assert.equal(
    hundredAchievements.find((item) => item.id === "hundred-questions")?.earned,
    true,
  );

  const fiveDayAttempts = [5, 6, 7, 8, 9].map((day) =>
    makeStudyAttempt({
      id: `five-day-${day}`,
      contentId: `topic-${day}`,
      questionIds: ["q1"],
      answers: { q1: true },
      submittedAt: localIso(2026, 1, day, 18),
    }),
  );
  const fiveDayGraded = collectGradedAnswers(fiveDayAttempts, []);
  const fiveDayStreak = summarizeStreak(fiveDayGraded, new Date(2026, 0, 9, 20));
  assert.equal(fiveDayStreak.currentStreak, 5);
  const fiveDayAchievements = buildAchievements({
    topicCompletions: collectTopicCompletions(fiveDayAttempts),
    gradedAnswers: fiveDayGraded,
    streak: fiveDayStreak,
    perfectCompletions: collectPerfectCompletions(fiveDayAttempts),
  });
  const streakAchievement = fiveDayAchievements.find(
    (item) => item.id === "streak-5",
  );
  assert.equal(streakAchievement?.earned, true);
  assert.ok(streakAchievement?.earnedAt);
});

test("XP is derived, so recalculating the same records returns the same total", () => {
  const attempt = makeStudyAttempt({
    questionIds: ["q1", "q2"],
    answers: { q1: true, q2: false },
  });

  const topicCompletions = collectTopicCompletions([attempt]);
  const graded = collectGradedAnswers([attempt], []);

  const first = calculateXpBreakdown(topicCompletions, [], graded);
  const second = calculateXpBreakdown(topicCompletions, [], graded);

  assert.deepEqual(second, first);
  assert.equal(
    first.total,
    XP_RULES.topicCompleted + XP_RULES.firstCorrectAnswer + XP_RULES.firstIncorrectAnswer,
  );
});
