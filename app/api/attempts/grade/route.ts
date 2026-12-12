import { NextResponse } from "next/server";
import { getGradableContent } from "@/lib/content/registry";
import { GradingError, gradeAttempt } from "@/lib/quiz/grade";
import { gradeRequestSchema } from "@/lib/validation/api";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = gradeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid grading request" }, { status: 400 });
  }

  const { contentId, mode, questionOrder, answers, startedAt, submittedAt } = parsed.data;
  const content = getGradableContent(contentId);
  if (!content) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  const expectedKind = mode === "exam" ? "exam" : "topic";
  if (content.kind !== expectedKind) {
    return NextResponse.json({ error: "Mode does not match this content" }, { status: 400 });
  }

  try {
    const result = gradeAttempt({
      questions: content.questions,
      questionOrder,
      answers,
      startedAt,
      submittedAt,
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof GradingError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
