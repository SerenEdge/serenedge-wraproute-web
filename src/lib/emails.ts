import { site } from "./site";

/** Where contact form enquiries are delivered. Not shown to visitors. */
const enquiryInbox = "dahamdissanayake05@gmail.com";

/** The two emails a contact form submission sends. Tables and inline styles, because Outlook and Gmail need them. */

type Enquiry = Record<string, string>;
export type EmailImage = "logo.png" | "tuk-tuk.jpg";
export type Email = {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  images: EmailImage[];
};

// The brand kit's colours, as in globals.css. Emails cannot read CSS variables.
const red = "#d9231c";
const cream = "#fff1d6";
const cocoa = "#2a1210";
const paper = "#fffbf2";
const sand = "#f0ddb8";
const clay = "#6b4a42";
const deepRed = "#a81610";

const font = "font-family:Figtree,'Segoe UI',Helvetica,Arial,sans-serif;";
const display = "font-family:'Bricolage Grotesque','Arial Black','Segoe UI',Helvetica,Arial,sans-serif;font-weight:800;";
const link = `color:${deepRed};font-weight:600;text-decoration:underline;`;

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();
const tel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

function button(label: string, href: string, filled = true) {
  const colour = filled ? `background:${red};color:${paper};` : `background:${paper};color:${cocoa};`;
  return `<table role="presentation" class="button" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 12px 0;"><tr>
<td align="center" bgcolor="${filled ? red : paper}" style="border:2px solid ${filled ? red : cocoa};border-radius:14px;mso-padding-alt:14px 24px;">
<a href="${escape(href)}" style="display:block;padding:14px 24px;border-radius:12px;${font}font-size:16px;line-height:20px;font-weight:700;text-decoration:none;${colour}">${escape(label)}</a>
</td></tr></table>`;
}

function layout({ title, preview, hero = "", body, footer }: { title: string; preview: string; hero?: string; body: string; footer: string }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${escape(title)}</title>
<style>
:root{color-scheme:light only}
@media (max-width:480px){.pad{padding-left:24px!important;padding-right:24px!important}.title{font-size:28px!important;line-height:32px!important}.outer{padding:0!important}.card{border-radius:0!important}.button{display:table!important;width:100%!important;margin-right:0!important}}
</style>
</head>
<body style="margin:0;padding:0;background:${cream};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escape(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${cream}"><tr><td class="outer" align="center" style="padding:32px 16px;">
<table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="${paper}" style="width:100%;max-width:600px;background:${paper};border-radius:20px;overflow:hidden;">
<tr><td class="pad" bgcolor="${red}" style="background:${red};padding:28px 40px;">
<img src="cid:logo" width="180" alt="WrapRoute" style="display:block;width:180px;height:auto;border:0;color:${cream};${display}font-size:24px;">
</td></tr>
${hero}
<tr><td class="pad" style="padding:36px 40px 28px;color:${cocoa};${font}font-size:17px;line-height:26px;">
<h1 class="title" style="margin:0 0 16px;${display}font-size:32px;line-height:38px;color:${cocoa};">${escape(title)}</h1>
${body}
</td></tr>
<tr><td class="pad" bgcolor="${cocoa}" style="background:${cocoa};padding:24px 40px;color:${sand};${font}font-size:14px;line-height:22px;">
${footer}
</td></tr>
</table>
</td></tr></table>
</body>
</html>`;
}

/** Email and phone live under different field names for brands and drivers. */
function contactOf(data: Enquiry) {
  const driver = data.audience === "driver";
  return {
    driver,
    name: oneLine(driver ? data["driver-name"] : data.name),
    email: driver ? data["driver-email"] : data.email,
    phone: oneLine(driver ? data["driver-phone"] : data.phone),
  };
}

/** To our inbox: everything they wrote, with a button that opens a reply to them. */
export function teamEmail(data: Enquiry): Email {
  const { driver, name, email, phone } = contactOf(data);
  const company = oneLine(data.company ?? "");
  const title = driver ? `${name} wants to carry a campaign` : `${name} from ${company} wants to advertise`;
  const brief = data.brief ?? "";

  const rows: [label: string, value: string, href?: string][] = driver
    ? [["Vehicle", data.vehicle], ["Usually drives in", oneLine(data.area) || "Not given"]]
    : [["Company", company]];
  rows.push(["Phone", phone, tel(phone)], email ? ["Email", email, `mailto:${email}`] : ["Email", "Not given"]);

  // Mail apps cut very long links, so only the start of a long message is quoted
  const quoted = brief.length > 500 ? `${brief.slice(0, 500)}…` : brief;
  const quote = quoted && `\n\n\nYou wrote:\n${quoted.split(/\r?\n/).map((line) => `> ${line}`).join("\n")}`;
  const replyBody = `Hi ${name},\n\nThank you for contacting WrapRoute.${quote}`.replace(/\r?\n/g, "\r\n");
  const replySubject = driver ? "Your vehicle and WrapRoute" : "Your campaign with WrapRoute";
  const reply =
    email && `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(replyBody)}`;

  const table = rows
    .map(([label, value, href]) => {
      const shown = href ? `<a href="${escape(href)}" style="${link}">${escape(value)}</a>` : escape(value);
      const cell = `padding:12px 0;border-top:1px solid ${sand};vertical-align:top;${font}font-size:16px;line-height:24px;`;
      return `<tr><td width="140" style="${cell}color:${clay};">${label}</td><td style="${cell}color:${cocoa};font-weight:600;word-break:break-word;">${shown}</td></tr>`;
    })
    .join("\n");

  const message = brief
    ? `<p style="margin:0 0 8px;color:${clay};font-size:16px;">What they are promoting, and where</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;"><tr><td bgcolor="${cream}" style="background:${cream};border-radius:14px;padding:18px 20px;${font}font-size:17px;line-height:27px;color:${cocoa};word-break:break-word;">${escape(brief).replace(/\r?\n/g, "<br>")}</td></tr></table>`
    : "";

  return {
    from: `WrapRoute website <${site.email}>`,
    to: enquiryInbox,
    replyTo: email || undefined,
    subject: driver ? `Driver: ${name}, ${data.vehicle}` : `Brand: ${name}, ${company}`,
    html: layout({
      title,
      preview: brief ? oneLine(brief).slice(0, 120) : `Call ${phone}`,
      body: `${message}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;border-bottom:1px solid ${sand};">
${table}
</table>
${reply ? button(`Reply to ${name.split(" ")[0]}`, reply) : ""}${button(`Call ${phone}`, tel(phone), !reply)}`,
      footer: `Sent from the contact form on ${site.domain}.${reply ? " You can also press Reply in your mail app, and it goes to them." : " They left no email address, so please call them."}`,
    }),
    text: [
      title,
      brief,
      rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
      email ? `Reply to this email to answer ${name}.` : `They left no email address. Call ${phone}.`,
    ].filter(Boolean).join("\n\n"),
    images: ["logo.png"],
  };
}

/** To the person who wrote. None when they gave no email address. */
export function confirmationEmail(data: Enquiry): Email | null {
  const { driver, name, email, phone } = contactOf(data);
  if (!email) return null;

  // Anyone can type a stranger's address into the form, so nothing free-form they typed is sent on.
  const first = name.split(" ")[0];
  const greeting = /^[\p{L}\p{M}'’-]{1,30}$/u.test(first) ? `Hi ${first},` : "Hello,";
  const number = /^[\d\s()+-]{9,20}$/.test(phone) ? phone : "";

  const title = "We have your message";
  const thanks = driver
    ? "Thank you for registering your vehicle with WrapRoute."
    : "Thank you for telling us about your campaign.";
  const next = `Our team will get back to you soon${number ? `, by email or on ${number}` : ""}.`;
  const more = "If you want to add anything, just reply to this email.";
  const page = `${site.url}${driver ? "/drivers" : "/"}#how`;
  const pageLabel = driver ? "See how it works for drivers" : "See how a campaign works";

  return {
    from: `WrapRoute <${site.email}>`,
    to: email,
    replyTo: site.email,
    subject: "We have your message, and will get back to you",
    html: layout({
      title,
      preview: `${thanks} ${next}`,
      hero: `<tr><td><img src="cid:tuk-tuk" width="600" alt="A tuk-tuk in a red WrapRoute wrap on a road by the sea" style="display:block;width:100%;height:auto;border:0;"></td></tr>`,
      body: `<p style="margin:0 0 16px;">${escape(greeting)}</p>
<p style="margin:0 0 16px;">${thanks} ${escape(next)}</p>
<p style="margin:0 0 28px;">${more}</p>
${button(pageLabel, page)}
<p style="margin:16px 0 0;">The WrapRoute team</p>`,
      footer: `<a href="mailto:${site.email}" style="color:${cream};font-weight:600;">${site.email}</a> &nbsp;·&nbsp; <a href="${tel(site.phone)}" style="color:${cream};font-weight:600;">${site.phone}</a><br>
${site.location}<br><br>
You are getting this because this address was entered in the form on ${site.domain}. If that was not you, you can ignore it.`,
    }),
    text: [greeting, `${thanks} ${next}`, more, `${pageLabel}: ${page}`, `The WrapRoute team\n${site.email}\n${site.phone}`].join("\n\n"),
    images: ["logo.png", "tuk-tuk.jpg"],
  };
}
