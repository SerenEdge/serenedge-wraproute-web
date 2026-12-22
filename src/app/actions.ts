"use server";

import { parseEnquiry, type ContactState } from "@/lib/contact";

const failed: ContactState = {
  status: "error",
  message: "We could not send your details. Please try again, or contact us directly.",
};

export async function sendEnquiry(_previous: ContactState, form: FormData): Promise<ContactState> {
  const { data, errors } = parseEnquiry(form);
  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please check the highlighted fields.", errors };
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL;

  if (!webhook) {
    // Never tell a visitor we received something that went nowhere.
    if (process.env.NODE_ENV === "production") {
      console.error("CONTACT_WEBHOOK_URL is not set; enquiry was not delivered.");
      return failed;
    }
    console.info("Enquiry (dev only, not delivered):", data);
  } else {
    try {
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        console.error(`Enquiry webhook returned ${response.status}`);
        return failed;
      }
    } catch (error) {
      console.error("Enquiry webhook failed", error);
      return failed;
    }
  }

  return { status: "sent", message: "Thank you. Our team will call you back." };
}
