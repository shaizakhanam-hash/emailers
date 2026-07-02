import { NextResponse } from "next/server";
import crypto from "crypto";
import { resend, chunk, sanitizeTag, sleep, BATCH_SIZE } from "@/lib/resend";
import { saveCandidateRecord } from "@/lib/db";
import { sign } from "@/lib/sign";
import { buildOutreachEmail } from "@/lib/email-template";

// Expected body:
// {
//   job: { title, companyName, location, description, replyToEmail },
//   candidates: [{ name, email }, ...]
// }
export async function POST(req) {
  try {
    const { job, candidates } = await req.json();

    if (!job?.title || !job?.companyName || !job?.description) {
      return NextResponse.json(
        { error: "Job title, company name, and description are required" },
        { status: 400 }
      );
    }
    if (!job?.replyToEmail) {
      return NextResponse.json(
        { error: "A reply-to email address is required so candidates can reach you" },
        { status: 400 }
      );
    }
    if (!Array.isArray(candidates) || candidates.length === 0) {
      return NextResponse.json({ error: "No candidates provided" }, { status: 400 });
    }
    if (!process.env.RESEND_FROM) {
      return NextResponse.json(
        { error: "RESEND_FROM is not set in environment variables" },
        { status: 500 }
      );
    }
    if (!process.env.APP_URL) {
      return NextResponse.json(
        { error: "APP_URL is not set in environment variables (needed to build the interest link)" },
        { status: 500 }
      );
    }

    // Generate our own id per candidate up front, because it needs to be
    // embedded in the email's "I'm interested" link before Resend assigns
    // its own email id.
    const enriched = candidates.map((c) => {
      const candidateId = crypto.randomUUID();
      const interestUrl = `${process.env.APP_URL}/api/respond?id=${candidateId}&sig=${sign(candidateId)}`;
      const html = buildOutreachEmail({
        candidateName: c.name,
        jobTitle: job.title,
        companyName: job.companyName,
        location: job.location,
        description: job.description,
        interestUrl,
      });
      return { candidateId, name: c.name, email: c.email, html };
    });

    const payloads = enriched.map((c) => ({
      from: process.env.RESEND_FROM,
      to: [c.email],
      reply_to: job.replyToEmail,
      subject: `${job.title} at ${job.companyName}`,
      html: c.html,
      tags: [{ name: "job", value: sanitizeTag(job.title) }],
    }));

    const batches = chunk(payloads, BATCH_SIZE);
    const enrichedBatches = chunk(enriched, BATCH_SIZE);
    let sentCount = 0;
    const errors = [];

    for (let b = 0; b < batches.length; b++) {
      const { data, error } = await resend.batch.send(batches[b]);

      if (error) {
        errors.push(error);
        continue;
      }

      await Promise.all(
        data.data.map(async (item, i) => {
          const meta = enrichedBatches[b][i];
          await saveCandidateRecord({
            id: meta.candidateId,
            resendId: item.id,
            job: job.title,
            companyName: job.companyName,
            name: meta.name,
            email: meta.email,
            status: "sent",
            opens: 0,
            clicks: 0,
            interested: false,
            respondedAt: null,
            lastEvent: "sent",
            sentAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          sentCount += 1;
        })
      );

      // Resend's rate limit is 2 requests/sec on most plans. A short pause
      // between batches keeps us comfortably under that for larger lists.
      if (batches.length > 1) await sleep(600);
    }

    return NextResponse.json({ sent: sentCount, failedBatches: errors.length, errors });
  } catch (err) {
    console.error("send route error", err);
    return NextResponse.json({ error: err.message || "Unknown error" }, { status: 500 });
  }
}
