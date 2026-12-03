import nodemailer from "nodemailer";

export const PASSWORD_RESET_OTP_EXPIRY_MINUTES = 10;

export function isEmailServiceConfigured() {
  const port = Number(process.env.SMTP_PORT);
  const secure = process.env.SMTP_SECURE;

  return Boolean(
    process.env.SMTP_HOST &&
      Number.isInteger(port) &&
      port > 0 &&
      port <= 65535 &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.EMAIL_FROM &&
      (!secure || ["true", "false"].includes(secure.toLowerCase()))
  );
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export function createPasswordResetOtpEmail(otp, userName) {
  const displayName = userName?.trim() || "there";
  const safeName = escapeHtml(displayName);
  const safeOtp = escapeHtml(otp);

  return {
    subject: "Reset your Petalia password",
    text: `Reset your password

Hi ${displayName},

Use the one-time password (OTP) below to reset your Petalia account password:

${otp}

This code is valid for ${PASSWORD_RESET_OTP_EXPIRY_MINUTES} minutes.

If you didn't request this, ignore this message. Never share your OTP with anyone.`,
    html: `<html>
<body style="font-family: Arial, sans-serif; line-height: 1.5; color: #222; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h2 style="margin-top: 0;">Reset your password</h2>
  <p>Hi ${safeName},</p>
  <p>Use the one-time password (OTP) below to reset your Petalia account password:</p>
  <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; background: #f4f4f6; padding: 14px 20px; text-align: center; border-radius: 6px; margin: 20px 0;">
    ${safeOtp}
  </div>
  <p>This code is valid for <strong>${PASSWORD_RESET_OTP_EXPIRY_MINUTES} minutes</strong>.</p>
  <p style="color: #666; font-size: 13px;">If you didn't request this, ignore this message. Never share your OTP with anyone.</p>
</body>
</html>`,
  };
}

export async function sendPasswordResetOtp(email, otp, userName) {
  if (!isEmailServiceConfigured()) {
    throw new Error("SMTP email service is not configured");
  }

  const port = Number(process.env.SMTP_PORT);
  const secureSetting = process.env.SMTP_SECURE;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure:
      secureSetting === undefined
        ? port === 465
        : secureSetting.toLowerCase() === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    ...createPasswordResetOtpEmail(otp, userName),
  });
}
