import { NextResponse } from "next/server";
import { resend } from "@/lib/resend";
import { getCandidateByResendId, updateCandidateRecord } from "@/lib/db";

// Resend signs every webhook request (via Svix). We MUST verify using the raw
// body string, not a parsed/re-stringified object, or the signature check fails.
export async function POST(req) {
  const payload = await req.text();

  let event;
  try {
    event = resend.webhooks.verify({
      payload,
      headers: {
        "svix-id": req.headers.get("svix-id"),
        "svix-timestamp": req.headers.get("svix-timestamp"),
        "svix-signature": req.headers.get("svix-signature"),
      },
      secret: process.env.RESEND_WEBHOOK_SECRET,
    });
  } catch (err) {
    console.error("Webhook signature verification failed", err);
    return new NextResponse("Invalid signature", { status: 400 });
  }

  const resendId = event?.data?.email_id;
  if (!resendId) {
    // Not an email-related event (e.g. domain event) - just acknowledge it.
    return NextResponse.json({ received: true });
  }

  const existing = await getCandidateByResendId(resendId);
  if (!existing) {
    // Event for an email we don't have a record for (e.g. sent outside this app)
    return NextResponse.json({ received: true });
  }

  const patch = { lastEvent: event.type, updatedAt: new Date().toISOString() };

  switch (event.type) {
    case "email.sent":
      patch.status = "sent";
      break;
    case "email.delivered":
      patch.status = "delivered";
      break;
    case "email.delivery_delayed":
      patch.status = "delayed";
      break;
    case "email.bounced":
      patch.status = "bounced";
      break;
    case "email.complained":
      patch.status = "complained";
      break;
    case "email.opened":
      patch.opens = (existing.opens || 0) + 1;
      patch.status = existing.status === "bounced" ? existing.status : "opened";
      break;
    case "email.clicked":
      patch.clicks = (existing.clicks || 0) + 1;
      patch.status = existing.status === "bounced" ? existing.status : "clicked";
      break;
    default:
      break;
  }

  await updateCandidateRecord(existing.id, patch);

  return NextResponse.json({ received: true });
}
