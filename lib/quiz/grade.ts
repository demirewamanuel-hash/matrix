import { optionLabel } from "@/lib/quiz/option-label";
import type { AttemptResult, QuestionOrderEntry, ReviewItem } from "@/types/attempt";
import type { Question } from "@/types/question";

export class GradingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GradingError";
  }
}

type GradeInput = {
  questions: readonly Question[];
  questionOrder: readonly QuestionOrderEntry[];
  answers: Record<string, string | null>;
  startedAt: string;
  submittedAt: string;
};

function requireQuestion(questionById: Map<string, Question>, questionId: string): Question {
  const question = questionById.get(questionId);
  if (!question) throw new GradingError(`Unknown question ${questionId}`);
  return question;
}

function assertOrderMatchesContent(
  questionById: Map<string, Question>,
  questionOrder: readonly QuestionOrderEntry[],
) {
  if (questionOrder.length !== questionById.size) {
    throw new GradingError("The submitted question set does not match this content.");
  }

  const seenQuestionIds = new Set<string>();
  for (const entry of questionOrder) {
    if (seenQuestionIds.has(entry.questionId)) {
      throw new GradingError(`Question ${entry.questionId} was submitted more than once`);
    }
    seenQuestionIds.add(entry.questionId);

    const question = requireQuestion(questionById, entry.questionId);
    const expectedOptionIds = new Set(question.options.map((option) => option.id));
    const submittedOptionIds = new Set(entry.optionIds);
    const isSamePermutation =
      submittedOptionIds.size === expectedOptionIds.size &&
      entry.optionIds.length === expectedOptionIds.size &&
      entry.optionIds.every((optionId) => expectedOptionIds.has(optionId));

    if (!isSamePermutation) {
      throw new GradingError(`Options for question ${entry.questionId} do not match the content`);
    }
  }
}

function elapsedSeconds(startedAt: string, submittedAt: string): number | null {
  const start = Date.parse(startedAt);
  const end = Date.parse(submittedAt);
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return Math.max(0, Math.round((end - start) / 1000));
}

export function gradeAttempt({
  questions,
  questionOrder,
  answers,
  startedAt,
  submittedAt,
}: GradeInput): AttemptResult {
  const questionById = new Map(questions.map((question) => [question.id, question]));
  const originalPositionById = new Map(questions.map((question, index) => [question.id, index + 1]));
  assertOrderMatchesContent(questionById, questionOrder);

  const orderByQuestionId = new Map(questionOrder.map((entry) => [entry.questionId, entry]));
  for (const [questionId, selectedOptionId] of Object.entries(answers)) {
    const entry = orderByQuestionId.get(questionId);
    if (!entry) throw new GradingError(`Answer submitted for unknown question ${questionId}`);
    if (selectedOptionId !== null && !entry.optionIds.includes(selectedOptionId)) {
      throw new GradingError(`Selected option is not valid for question ${questionId}`);
    }
  }

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let earnedMarks = 0;
  let totalMarks = 0;

  const review: ReviewItem[] = questionOrder.map((entry) => {
    const question = requireQuestion(questionById, entry.questionId);
    const marks = question.marks ?? 1;
    const selectedOptionId = answers[entry.questionId] ?? null;
    const isCorrect = selectedOptionId === null ? null : selectedOptionId === question.correctOptionId;
    const earned = isCorrect === true ? marks : 0;
    const optionTextById = new Map(question.options.map((option) => [option.id, option.text]));

    totalMarks += marks;
    earnedMarks += earned;
    if (isCorrect === null) unansweredCount += 1;
    else if (isCorrect) correctCount += 1;
    else incorrectCount += 1;

    return {
      questionId: question.id,
      position: originalPositionById.get(question.id) ?? 0,
      text: question.text,
      figure: question.figure,
      solutionFigure: question.solutionFigure,
      options: entry.optionIds.map((optionId, index) => ({
        id: optionId,
        label: optionLabel(index),
        text: optionTextById.get(optionId) ?? "",
      })),
      selectedOptionId,
      correctOptionId: question.correctOptionId,
      isCorrect,
      earnedMarks: earned,
      totalMarks: marks,
      explanation: question.explanation,
    };
  });

  return {
    totalQuestions: questionOrder.length,
    correctCount,
    incorrectCount,
    unansweredCount,
    earnedMarks,
    totalMarks,
    percentage: totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 1000) / 10 : 0,
    timeTakenSeconds: elapsedSeconds(startedAt, submittedAt),
    review,
  };
}

export function checkSingleAnswer(question: Question, selectedOptionId: string) {
  const isOption = question.options.some((option) => option.id === selectedOptionId);
  if (!isOption) throw new GradingError(`Selected option is not valid for question ${question.id}`);

  return {
    selectedOptionId,
    correctOptionId: question.correctOptionId,
    isCorrect: selectedOptionId === question.correctOptionId,
    explanation: question.explanation,
  };
}
