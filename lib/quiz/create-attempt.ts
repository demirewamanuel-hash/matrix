import { GAMIFICATION_RULES_VERSION } from "@/lib/gamification/rules";
import { buildQuestionOrder } from "@/lib/quiz/randomize";
import type { ExamSettings, QuizAttempt } from "@/types/attempt";
import type { PublicQuestion } from "@/types/question";

type CreateAttemptInput = {
  mode: QuizAttempt["mode"];
  contentId: string;
  contentTitle: string;
  subjectId: string;
  questions: PublicQuestion[];
  settings: ExamSettings;
  durationMinutes: number | null;
};

export function createAttempt(input: CreateAttemptInput, now: Date = new Date()): QuizAttempt {
  const questionOrder = buildQuestionOrder(input.questions, input.settings);
  const startedAt = now.toISOString();
  const deadlineAt =
    input.durationMinutes === null
      ? null
      : new Date(now.getTime() + input.durationMinutes * 60_000).toISOString();

  return {
    id: crypto.randomUUID(),
    mode: input.mode,
    contentId: input.contentId,
    contentTitle: input.contentTitle,
    subjectId: input.subjectId,
    status: "in_progress",
    rulesVersion: GAMIFICATION_RULES_VERSION,
    questionOrder,
    answers: Object.fromEntries(questionOrder.map((entry) => [entry.questionId, null])),
    feedback: {},
    markedQuestions: [],
    visitedQuestions: questionOrder[0] ? [questionOrder[0].questionId] : [],
    currentQuestionIndex: 0,
    settings: input.settings,
    durationMinutes: input.durationMinutes,
    startedAt,
    deadlineAt,
    submittedAt: null,
    result: null,
  };
}
