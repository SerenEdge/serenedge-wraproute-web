import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Email } from "./emails";

/** Sends one email through Resend. Throws when Resend does not accept it. */
export async function sendEmail(apiKey: string, { from, to, replyTo, subject, html, text, images }: Email) {
  // Pictures travel inside the email, so they show without the website
  const attachments = await Promise.all(
    images.map(async (filename) => ({
      filename,
      content: await readFile(join(process.cwd(), "src/assets/email", filename), "base64"),
      content_id: filename.split(".")[0],
      content_type: filename.endsWith("png") ? "image/png" : "image/jpeg",
    })),
  );

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, reply_to: replyTo, subject, html, text, attachments }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}: ${await response.text()}`);
}
