import { NextResponse } from "next/server";
import { getTopic } from "@/lib/content/registry";
import { checkSingleAnswer, GradingError } from "@/lib/quiz/grade";
import { practiceCheckRequestSchema } from "@/lib/validation/api";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = practiceCheckRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid practice check request" }, { status: 400 });
  }

  const topic = getTopic(parsed.data.topicId);
  const question = topic?.questions.find((item) => item.id === parsed.data.questionId);
  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  try {
    return NextResponse.json(checkSingleAnswer(question, parsed.data.selectedOptionId));
  } catch (error) {
    if (error instanceof GradingError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
