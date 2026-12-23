"use server";

import { parseEnquiry, trapField, type ContactState } from "@/lib/contact";
import { confirmationEmail, teamEmail } from "@/lib/emails";
import { sendEmail } from "@/lib/resend";

const failed: ContactState = {
  status: "error",
  message: "We could not send your details. Please try again, or contact us directly.",
};
const sent: ContactState = { status: "sent", message: "Thank you. Our team will get back to you." };

export async function sendEnquiry(_previous: ContactState, form: FormData): Promise<ContactState> {
  // People never see this field, so only a bot fills it in
  if (form.get(trapField)) return sent;

  const { data, errors } = parseEnquiry(form);
  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please check the highlighted fields.", errors };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Never tell a visitor we received something that went nowhere.
    console.error("RESEND_API_KEY is not set; enquiry was not delivered.");
    return failed;
  }

  try {
    await sendEmail(apiKey, teamEmail(data));
  } catch (error) {
    console.error("Enquiry email failed", error);
    return failed;
  }

  // We have the enquiry by now, so a failed confirmation is not the visitor's problem.
  const confirmation = confirmationEmail(data);
  if (!confirmation) return sent;
  try {
    await sendEmail(apiKey, confirmation);
  } catch (error) {
    console.error("Confirmation email failed", error);
    return sent;
  }
  return { status: "sent", message: "Thank you. Our team will get back to you, and we have emailed you a confirmation." };
}
