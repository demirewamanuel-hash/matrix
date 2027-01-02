import {
  questionActivityKey,
  type QuestionAnsweredEvent,
} from "@/lib/gamification/activity-log";
import {
  isExamCompleted,
  isPerfectAttempt,
  isTopicCompleted,
} from "@/lib/gamification/rules";
import type { QuizAttempt } from "@/types/attempt";

export type GradedAnswer = {
  attemptId: string;
  questionId: string;
  subjectId: string;
  contentId: string;
  mode: QuizAttempt["mode"];
  correct: boolean;
  at: string;
};

export type TopicCompletion = {
  contentId: string;
  title: string;
  subjectId: string;
  completedAt: string;
};

export type ExamCompletion = {
  attemptId: string;
  examId: string;
  title: string;
  subjectId: string;
  completedAt: string;
  percentage: number;
  totalQuestions: number;
  correctCount: number;
  unansweredCount: number;
};

export type PerfectCompletion = {
  attemptId: string;
  contentId: string;
  title: string;
  subjectId: string;
  submittedAt: string;
};

export function attemptActivityTime(attempt: QuizAttempt): string {
  return attempt.submittedAt ?? attempt.startedAt;
}

function timeValue(iso: string): number {
  const value = Date.parse(iso);
  return Number.isNaN(value) ? 0 : value;
}

function sortByTimeAsc<T>(items: T[], getTime: (item: T) => string): T[] {
  return [...items].sort((a, b) => timeValue(getTime(a)) - timeValue(getTime(b)));
}

/*
 * Every graded question the student has actually had evaluated:
 * checked practice answers and completed attempts (practice or exam).
 * Selecting an option without checking or submitting it does not qualify.
 */
export function collectGradedAnswers(
  attempts: readonly QuizAttempt[],
  events: readonly QuestionAnsweredEvent[],
): GradedAnswer[] {
  const answeredAtByKey = new Map<string, string>();
  for (const event of events) {
    const key = questionActivityKey(event.attemptId, event.questionId);
    if (!answeredAtByKey.has(key)) answeredAtByKey.set(key, event.answeredAt);
  }
  const collected = new Map<string, GradedAnswer>();

  function record(attempt: QuizAttempt, questionId: string, correct: boolean) {
    const key = questionActivityKey(attempt.id, questionId);
    if (collected.has(key)) return;

    collected.set(key, {
      attemptId: attempt.id,
      questionId,
      subjectId: attempt.subjectId,
      contentId: attempt.contentId,
      mode: attempt.mode,
      correct,
      at: answeredAtByKey.get(key) ?? attemptActivityTime(attempt),
    });
  }

  for (const attempt of attempts) {
    if (attempt.mode === "study") {
      for (const [questionId, feedback] of Object.entries(attempt.feedback)) {
        record(attempt, questionId, feedback.isCorrect);
      }
    }

    if (attempt.status !== "completed" || !attempt.result) continue;

    for (const item of attempt.result.review) {
      if (item.isCorrect === null) continue;
      record(attempt, item.questionId, item.isCorrect);
    }
  }

  return sortByTimeAsc([...collected.values()], (answer) => answer.at);
}

export function collectTopicCompletions(
  attempts: readonly QuizAttempt[],
): TopicCompletion[] {
  const completed = sortByTimeAsc(
    attempts.filter((attempt) => isTopicCompleted(attempt)),
    attemptActivityTime,
  );

  const firstByTopic = new Map<string, TopicCompletion>();
  for (const attempt of completed) {
    if (firstByTopic.has(attempt.contentId)) continue;

    firstByTopic.set(attempt.contentId, {
      contentId: attempt.contentId,
      title: attempt.contentTitle,
      subjectId: attempt.subjectId,
      completedAt: attemptActivityTime(attempt),
    });
  }

  return sortByTimeAsc([...firstByTopic.values()], (topic) => topic.completedAt);
}

export function collectExamCompletions(
  attempts: readonly QuizAttempt[],
): ExamCompletion[] {
  const completions: ExamCompletion[] = [];

  for (const attempt of attempts) {
    if (!isExamCompleted(attempt)) continue;

    const result = attempt.result;
    if (!result) continue;

    completions.push({
      attemptId: attempt.id,
      examId: attempt.contentId,
      title: attempt.contentTitle,
      subjectId: attempt.subjectId,
      completedAt: attemptActivityTime(attempt),
      percentage: result.percentage,
      totalQuestions: result.totalQuestions,
      correctCount: result.correctCount,
      unansweredCount: result.unansweredCount,
    });
  }

  return sortByTimeAsc(completions, (completion) => completion.completedAt);
}

export function collectPerfectCompletions(
  attempts: readonly QuizAttempt[],
): PerfectCompletion[] {
  const perfect: PerfectCompletion[] = [];

  for (const attempt of attempts) {
    if (!isPerfectAttempt(attempt)) continue;

    perfect.push({
      attemptId: attempt.id,
      contentId: attempt.contentId,
      title: attempt.contentTitle,
      subjectId: attempt.subjectId,
      submittedAt: attemptActivityTime(attempt),
    });
  }

  return sortByTimeAsc(perfect, (completion) => completion.submittedAt);
}
