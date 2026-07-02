import { NextResponse } from "next/server";
import { getAllCandidateRecords } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const records = await getAllCandidateRecords();

  const byJob = {};
  for (const r of records) {
    if (!byJob[r.job]) {
      byJob[r.job] = {
        job: r.job,
        companyName: r.companyName,
        sent: 0,
        delivered: 0,
        opened: 0,
        clicked: 0,
        bounced: 0,
        interested: 0,
        candidates: [],
      };
    }
    const bucket = byJob[r.job];
    bucket.sent += 1;
    if (["delivered", "opened", "clicked"].includes(r.status)) bucket.delivered += 1;
    if (r.opens > 0) bucket.opened += 1;
    if (r.clicks > 0) bucket.clicked += 1;
    if (r.status === "bounced") bucket.bounced += 1;
    if (r.interested) bucket.interested += 1;
    bucket.candidates.push(r);
  }

  const jobs = Object.values(byJob).sort((a, b) => a.job.localeCompare(b.job));

  const totals = jobs.reduce(
    (acc, r) => ({
      sent: acc.sent + r.sent,
      delivered: acc.delivered + r.delivered,
      opened: acc.opened + r.opened,
      clicked: acc.clicked + r.clicked,
      bounced: acc.bounced + r.bounced,
      interested: acc.interested + r.interested,
    }),
    { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, interested: 0 }
  );

  return NextResponse.json({ jobs, totals });
}
