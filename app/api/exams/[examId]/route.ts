import { NextResponse } from "next/server";
import { getExam } from "@/lib/content/registry";
import { toPublicExam } from "@/lib/content/public";

type RouteContext = { params: Promise<{ examId: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { examId } = await params;
  const exam = getExam(examId);
  if (!exam) {
    return NextResponse.json({ error: "Examination not found" }, { status: 404 });
  }
  return NextResponse.json(toPublicExam(exam));
}
