import { NextResponse } from "next/server";
import { getTopic } from "@/lib/content/registry";
import { toPublicTopic } from "@/lib/content/public";

type RouteContext = { params: Promise<{ topicId: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { topicId } = await params;
  const topic = getTopic(topicId);
  if (!topic) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }
  return NextResponse.json(toPublicTopic(topic));
}
