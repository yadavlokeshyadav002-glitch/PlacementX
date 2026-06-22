import nodemailer from "nodemailer";

function hasSmtpConfig() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export function requireSmtpConfig() {
  if (!hasSmtpConfig()) {
    throw new Error("Email service is not configured. Add SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM in server/.env.");
  }
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

export async function sendPortalEmail({ to, subject, html, fallback }) {
  if (!hasSmtpConfig()) {
    console.log(`Email skipped: ${fallback || `${subject} -> ${to}`}`);
    return;
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || "Placement Cell <no-reply@placementcell.local>",
    to,
    subject,
    html
  });
}

export async function sendJobMatchEmail({ to, name, job, score }) {
  await sendPortalEmail({
    to,
    subject: `Job match: ${job.title} at ${job.companyName}`,
    html: `
      <p>Hello ${name},</p>
      <p>Your resume matches <strong>${job.title}</strong> at <strong>${job.companyName}</strong>.</p>
      <p>Match score: <strong>${score}%</strong></p>
      <p>Open the placement portal to apply or track your application.</p>
    `,
    fallback: `${name} matched ${job.title} at ${job.companyName} with ${score}% score.`
  });
}

export async function sendOtpEmail({ to, name, otp }) {
  requireSmtpConfig();

  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: "Your PlacementX signup OTP",
    html: `
      <p>Hello ${name},</p>
      <p>Your PlacementX OTP is <strong style="font-size:20px;letter-spacing:4px">${otp}</strong>.</p>
      <p>This code expires in 10 minutes. If you did not request it, ignore this email.</p>
    `
  });
}

export async function sendAccountCreatedEmail({ to, name, role }) {
  await sendPortalEmail({
    to,
    subject: "Your PlacementX account is ready",
    html: `
      <p>Hello ${name},</p>
      <p>Your <strong>${role}</strong> account has been created successfully.</p>
      <p>You can now complete your profile and use the placement portal.</p>
    `,
    fallback: `Account created for ${name} (${role}) at ${to}.`
  });
}

export async function sendAccountAccessEmail({ to, name, title, message }) {
  await sendPortalEmail({
    to,
    subject: title,
    html: `
      <p>Hello ${name},</p>
      <p>${message}</p>
      <p>Open PlacementX for complete account details.</p>
    `,
    fallback: `${title} for ${to}: ${message}`
  });
}

export async function sendApplicationStatusEmail({ to, name, jobTitle, companyName, status }) {
  await sendPortalEmail({
    to,
    subject: `Application ${status}: ${jobTitle}`,
    html: `
      <p>Hello ${name},</p>
      <p>Your application for <strong>${jobTitle}</strong>${companyName ? ` at <strong>${companyName}</strong>` : ""} has been <strong>${status}</strong>.</p>
      <p>Visit PlacementX to track the next step.</p>
    `,
    fallback: `${name}'s application for ${jobTitle} is ${status}.`
  });
}
