import type { Exam, PublicExam } from "@/types/exam";
import type { PublicQuestion, Question } from "@/types/question";
import type { PublicTopic, Topic } from "@/types/topic";

/*
 * Public DTOs never include correctOptionId or explanation. Answers are only
 * released by the practice check and grading endpoints.
 */
export function toPublicQuestion(question: Question): PublicQuestion {
  return {
    id: question.id,
    text: question.text,
    figure: question.figure,
    options: question.options.map((option) => ({ id: option.id, text: option.text, figure: option.figure })),
  };
}

export function toPublicTopic(topic: Topic): PublicTopic {
  const { questions, ...rest } = topic;
  return { ...rest, questions: questions.map(toPublicQuestion) };
}

export function toPublicExam(exam: Exam): PublicExam {
  const { questions, ...rest } = exam;
  return { ...rest, questions: questions.map(toPublicQuestion) };
}
