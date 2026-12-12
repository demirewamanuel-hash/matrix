import type { ExamSettings, QuestionOrderEntry } from "@/types/attempt";

export type RandomSource = () => number;

type OrderableQuestion = {
  id: string;
  options: readonly { id: string }[];
};

export function shuffle<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function buildQuestionOrder(
  questions: readonly OrderableQuestion[],
  settings: ExamSettings,
  random: RandomSource = Math.random,
): QuestionOrderEntry[] {
  const orderedQuestions = settings.shuffleQuestions ? shuffle(questions, random) : [...questions];

  return orderedQuestions.map((question) => {
    const optionIds = question.options.map((option) => option.id);
    return {
      questionId: question.id,
      optionIds: settings.shuffleOptions ? shuffle(optionIds, random) : optionIds,
    };
  });
}
