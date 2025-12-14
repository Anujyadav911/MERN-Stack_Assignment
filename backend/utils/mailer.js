const nodemailer = require("nodemailer");
require("dotenv").config();

async function createTransporter() {
  if (process.env.USE_ETHEREAL === "true") {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
  }

  if (!process.env.SMTP_HOST)
    throw new Error("SMTP_HOST is not configured in .env");

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendMail({ to, subject, html }) {
  const transporter = await createTransporter();
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });

  if (nodemailer.getTestMessageUrl(info)) {
    return { info, preview: nodemailer.getTestMessageUrl(info) };
  }
  return { info };
}

module.exports = { sendMail };
