import { NextResponse } from "next/server";
import { getSubjectSummaries } from "@/lib/content/registry";

export function GET() {
  return NextResponse.json({ subjects: getSubjectSummaries() });
}
