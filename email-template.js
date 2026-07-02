import { verify } from "@/lib/sign";
import { getCandidateRecord, updateCandidateRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET because this is a link a candidate clicks from their email client, not
// an API call from our own frontend.
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const sig = searchParams.get("sig");

  if (!verify(id, sig)) {
    return htmlResponse(
      "This link isn't valid",
      "It may have been altered or copied incorrectly. Please reply to the original email instead.",
      400
    );
  }

  const existing = await getCandidateRecord(id);
  if (!existing) {
    return htmlResponse(
      "We couldn't find this invitation",
      "It may have expired or already been removed. Please reply to the original email instead.",
      404
    );
  }

  if (!existing.interested) {
    await updateCandidateRecord(id, {
      interested: true,
      respondedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  return htmlResponse(
    "Thanks — we've recorded your interest!",
    `Someone from ${escapeHtml(existing.companyName)} will follow up with you about the ${escapeHtml(
      existing.job
    )} role shortly.`,
    200
  );
}

function htmlResponse(title, body, status) {
  const html = `
<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f4f5f7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:64px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;border:1px solid #e5e7eb;">
            <tr>
              <td style="padding:36px;text-align:center;">
                <h1 style="margin:0 0 12px;color:#111827;font-size:19px;">${title}</h1>
                <p style="margin:0;color:#6b7280;font-size:14px;line-height:1.6;">${body}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
