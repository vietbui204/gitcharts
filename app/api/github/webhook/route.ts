import { NextRequest, NextResponse } from "next/server";
import { mapWebhookToJobType, verifyGithubWebhookSignature } from "@/lib/github/webhook";

export async function POST(request: NextRequest) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;

  if (!secret) {
    return NextResponse.json({ error: "GITHUB_WEBHOOK_SECRET is not configured" }, { status: 500 });
  }

  const body = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  const eventType = request.headers.get("x-github-event") ?? "unknown";
  const deliveryId = request.headers.get("x-github-delivery") ?? "unknown";

  const verified = verifyGithubWebhookSignature({ body, signature, secret });

  if (!verified) {
    return NextResponse.json({ error: "Invalid GitHub webhook signature" }, { status: 401 });
  }

  const payload = JSON.parse(body) as {
    action?: string;
    repository?: {
      id: number;
      full_name: string;
    };
  };

  return NextResponse.json({
    accepted: true,
    deliveryId,
    eventType,
    action: payload.action ?? null,
    repository: payload.repository?.full_name ?? null,
    queuedJobType: mapWebhookToJobType(eventType)
  });
}

