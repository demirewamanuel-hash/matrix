import { isTopicCompleted } from "@/lib/gamification/rules";
import type { QuizAttempt } from "@/types/attempt";

export type SubjectProgress = {
  subjectId: string;
  completedTopics: number;
  totalTopics: number;
};

export type ProgressSummary = {
  topicsStarted: number;
  topicsCompleted: number;
  topicsInProgress: number;
  questionsAnswered: number;
  correctAnswers: number;
  overallPercent: number;
  subjects: SubjectProgress[];
  recentStudy: QuizAttempt[];
  examHistory: QuizAttempt[];
  continueAttempt: QuizAttempt | null;
};

type ProgressTotals = {
  totalTopics: number;
  topicsBySubject: Record<string, number>;
  subjectIds: string[];
};

function answeredCount(attempt: QuizAttempt): number {
  return Object.values(attempt.answers).filter((value) => value !== null).length;
}

function correctCount(attempt: QuizAttempt): number {
  if (attempt.status === "completed" && attempt.result) return attempt.result.correctCount;
  return Object.values(attempt.feedback).filter((feedback) => feedback.isCorrect).length;
}

function byStartedAtDesc(a: QuizAttempt, b: QuizAttempt) {
  return Date.parse(b.startedAt) - Date.parse(a.startedAt);
}

export function summarizeProgress(attempts: QuizAttempt[], totals: ProgressTotals): ProgressSummary {
  const studyAttempts = attempts.filter((attempt) => attempt.mode === "study");
  const examAttempts = attempts.filter((attempt) => attempt.mode === "exam");

  const startedTopicIds = new Set(studyAttempts.map((attempt) => attempt.contentId));
  const completedTopicAttempts = studyAttempts.filter((attempt) =>
    isTopicCompleted(attempt),
  );
  const completedTopicIds = new Set(completedTopicAttempts.map((attempt) => attempt.contentId));

  const completedBySubject = new Map<string, Set<string>>();
  for (const attempt of completedTopicAttempts) {
    const set = completedBySubject.get(attempt.subjectId) ?? new Set<string>();
    set.add(attempt.contentId);
    completedBySubject.set(attempt.subjectId, set);
  }

  const subjects: SubjectProgress[] = totals.subjectIds.map((subjectId) => ({
    subjectId,
    completedTopics: completedBySubject.get(subjectId)?.size ?? 0,
    totalTopics: totals.topicsBySubject[subjectId] ?? 0,
  }));

  const recentStudy: QuizAttempt[] = [];
  const seenTopics = new Set<string>();
  for (const attempt of [...studyAttempts].sort(byStartedAtDesc)) {
    if (seenTopics.has(attempt.contentId)) continue;
    seenTopics.add(attempt.contentId);
    recentStudy.push(attempt);
    if (recentStudy.length === 5) break;
  }

  const examHistory = examAttempts
    .filter((attempt) => attempt.status === "completed")
    .sort((a, b) => Date.parse(b.submittedAt ?? b.startedAt) - Date.parse(a.submittedAt ?? a.startedAt));

  const continueAttempt = [...attempts]
    .filter((attempt) => attempt.status === "in_progress")
    .sort(byStartedAtDesc)[0] ?? null;

  return {
    topicsStarted: startedTopicIds.size,
    topicsCompleted: completedTopicIds.size,
    topicsInProgress: [...startedTopicIds].filter((id) => !completedTopicIds.has(id)).length,
    questionsAnswered: studyAttempts.reduce((total, attempt) => total + answeredCount(attempt), 0),
    correctAnswers: studyAttempts.reduce((total, attempt) => total + correctCount(attempt), 0),
    overallPercent:
      totals.totalTopics > 0 ? Math.round((completedTopicIds.size / totals.totalTopics) * 100) : 0,
    subjects,
    recentStudy,
    examHistory,
    continueAttempt,
  };
}
