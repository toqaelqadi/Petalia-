import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

import { Admins } from "../../users/models/admin.model.js";
import {
  isEmailServiceConfigured,
  PASSWORD_RESET_OTP_EXPIRY_MINUTES,
  sendPasswordResetOtp,
} from "../services/email.service.js";
import {
  generateRefreshToken,
  generateToken,
  hashPassword,
  hashToken,
  isPasswordValid,
  sendResponse,
} from "../../../utils/helper.js";
import { validateData } from "../../../utils/validateData.js";

const OTP_LIFETIME_MS = PASSWORD_RESET_OTP_EXPIRY_MINUTES * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const OTP_HASH_ROUNDS = 10;

const OTP_FIELDS = [
  "passwordResetOtpHash",
  "passwordResetOtpExpiresAt",
  "passwordResetOtpAttempts",
];

const TOKEN_FIELDS = ["passwordResetTokenHash", "passwordResetTokenExpiresAt"];

const toUnset = (fields) => Object.fromEntries(fields.map((field) => [field, 1]));
const OTP_FIELDS_TO_UNSET = toUnset(OTP_FIELDS);
const TOKEN_FIELDS_TO_UNSET = toUnset(TOKEN_FIELDS);
const RESET_FIELDS_TO_UNSET = toUnset([...OTP_FIELDS, ...TOKEN_FIELDS]);

function missingFieldsMessage(missing) {
  return `missing or empty fields ${missing.join(" - ")}`;
}

function normalizeEmail(email) {
  if (typeof email !== "string") {
    return null;
  }

  const normalizedEmail = email.trim().toLowerCase();
  return normalizedEmail.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ? normalizedEmail
    : null;
}

function invalidOtpResponse(res) {
  return sendResponse(res, 400, false, "Invalid or expired OTP");
}

function adminProfile(admin) {
  return {
    id: admin._id,
    firstName: admin.firstName,
    lastName: admin.lastName,
    email: admin.email,
    role: admin.role,
  };
}

function getRefreshCookieOptions() {
  const configuredSameSite = process.env.REFRESH_COOKIE_SAME_SITE;
  const sameSite = ["lax", "strict", "none"].includes(configuredSameSite)
    ? configuredSameSite
    : "lax";

  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || sameSite === "none",
    sameSite,
  };
}

export async function adminLogin(req, res) {
  const { valid, missing } = validateData(["email", "password"], req.body);
  if (!valid) {
    return sendResponse(res, 400, false, missingFieldsMessage(missing));
  }

  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string") {
    return sendResponse(res, 400, false, "email and password must be text");
  }

  const admin = await Admins.findOne({ email: email.trim().toLowerCase() });
  if (!admin || !admin.isActive) {
    return sendResponse(res, 401, false, "Invalid email or password");
  }

  const passwordMatch = await isPasswordValid(password, admin.password);
  if (!passwordMatch) {
    return sendResponse(res, 401, false, "Invalid email or password");
  }

  const accessToken = generateToken(admin);
  const refreshToken = generateRefreshToken(admin);

  admin.refreshTokenHash = hashToken(refreshToken);
  await admin.save();

  res.cookie("refreshToken", refreshToken, {
    ...getRefreshCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  sendResponse(res, 200, true, "Login successful", {
    accessToken,
    admin: adminProfile(admin),
  });
}

export async function adminRefreshToken(req, res) {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    return sendResponse(res, 401, false, "Refresh token is required");
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    return sendResponse(res, 401, false, "Refresh token expired or invalid");
  }

  const admin = await Admins.findById(payload.userId);
  if (
    !admin ||
    !admin.isActive ||
    admin.refreshTokenHash !== hashToken(refreshToken)
  ) {
    return sendResponse(res, 401, false, "Invalid refresh token");
  }

  sendResponse(res, 200, true, "", { accessToken: generateToken(admin) });
}

export async function adminLogout(req, res) {
  const refreshToken = req.cookies?.refreshToken;

  if (refreshToken) {
    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
      // The refresh token may already be expired.
    }

    if (payload) {
      await Admins.findByIdAndUpdate(payload.userId, { refreshTokenHash: null });
    }
  }

  res.clearCookie("refreshToken", getRefreshCookieOptions());
  sendResponse(res, 200, true, "Logout successful");
}

export async function adminWho(req, res) {
  const admin = await Admins.findById(req.userId);
  if (!admin || !admin.isActive) {
    return sendResponse(res, 404, false, "admin not found");
  }
  sendResponse(res, 200, true, "", adminProfile(admin));
}

export async function adminForgetPass(req, res) {
  const { valid, missing } = validateData(["email"], req.body);
  if (!valid) {
    return sendResponse(res, 400, false, missingFieldsMessage(missing));
  }

  const email = normalizeEmail(req.body.email);
  if (!email) {
    return sendResponse(res, 400, false, "A valid email is required");
  }

  if (!isEmailServiceConfigured()) {
    return sendResponse(res, 503, false, "Password reset email service is not configured");
  }

  const admin = await Admins.findOne({ email, isActive: true });

  if (admin) {
    const otp = crypto.randomInt(0, 1000000).toString().padStart(6, "0");
    const otpHash = await bcrypt.hash(otp, OTP_HASH_ROUNDS);
    const expiresAt = new Date(Date.now() + OTP_LIFETIME_MS);

    const otpUpdateResult = await Admins.updateOne(
      { _id: admin._id, isActive: true },
      {
        $set: {
          passwordResetOtpHash: otpHash,
          passwordResetOtpExpiresAt: expiresAt,
          passwordResetOtpAttempts: 0,
        },
        $unset: TOKEN_FIELDS_TO_UNSET,
      }
    );

    if (otpUpdateResult.modifiedCount === 1) {
      try {
        await sendPasswordResetOtp(
          email,
          otp,
          `${admin.firstName} ${admin.lastName}`.trim()
        );
      } catch (error) {
        try {
          await Admins.updateOne(
            { _id: admin._id, passwordResetOtpHash: otpHash },
            { $unset: OTP_FIELDS_TO_UNSET }
          );
        } catch (cleanupError) {
          console.error(
            `Failed to clear unsent password reset OTP (${cleanupError.name || "Error"})`
          );
        }

        console.error(
          `Failed to send password reset OTP email (${error.name || "Error"})`
        );
      }
    }
  }

  // Same answer whether or not the account exists, so emails cannot be enumerated.
  sendResponse(
    res,
    202,
    true,
    "If an active admin account matches this email, an OTP will be sent if email delivery succeeds."
  );
}

export async function adminVerifyOtp(req, res) {
  const { valid, missing } = validateData(["email", "otp"], req.body);
  if (!valid) {
    return sendResponse(res, 400, false, missingFieldsMessage(missing));
  }

  const email = normalizeEmail(req.body.email);
  const { otp } = req.body;
  if (!email || typeof otp !== "string" || !/^\d{6}$/.test(otp)) {
    return sendResponse(res, 400, false, "A valid email and six-digit OTP are required");
  }

  const admin = await Admins.findOne({ email, isActive: true }).select(
    "+passwordResetOtpHash +passwordResetOtpExpiresAt +passwordResetOtpAttempts"
  );

  if (!admin || !admin.passwordResetOtpHash || !admin.passwordResetOtpExpiresAt) {
    return invalidOtpResponse(res);
  }

  if ((admin.passwordResetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    return sendResponse(res, 429, false, "Too many invalid OTP attempts");
  }

  const now = new Date();
  if (admin.passwordResetOtpExpiresAt <= now) {
    await Admins.updateOne(
      { _id: admin._id, passwordResetOtpHash: admin.passwordResetOtpHash },
      { $unset: OTP_FIELDS_TO_UNSET }
    );
    return invalidOtpResponse(res);
  }

  const stillValid = {
    _id: admin._id,
    isActive: true,
    passwordResetOtpHash: admin.passwordResetOtpHash,
    passwordResetOtpExpiresAt: { $gt: now },
    passwordResetOtpAttempts: { $lt: MAX_OTP_ATTEMPTS },
  };

  const otpMatches = await bcrypt.compare(otp, admin.passwordResetOtpHash);
  if (!otpMatches) {
    await Admins.updateOne(stillValid, { $inc: { passwordResetOtpAttempts: 1 } });
    return invalidOtpResponse(res);
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const updateResult = await Admins.updateOne(stillValid, {
    $set: {
      passwordResetTokenHash: hashToken(resetToken),
      passwordResetTokenExpiresAt: new Date(Date.now() + OTP_LIFETIME_MS),
    },
    $unset: OTP_FIELDS_TO_UNSET,
  });

  if (updateResult.modifiedCount !== 1) {
    return invalidOtpResponse(res);
  }

  sendResponse(res, 200, true, "OTP verified successfully", { resetToken });
}

export async function adminResetPass(req, res) {
  const { valid, missing } = validateData(["email", "resetToken", "newPassword"], req.body);
  if (!valid) {
    return sendResponse(res, 400, false, missingFieldsMessage(missing));
  }

  const email = normalizeEmail(req.body.email);
  const { resetToken, newPassword } = req.body;

  if (!email || typeof resetToken !== "string" || !/^[a-f\d]{64}$/i.test(resetToken)) {
    return sendResponse(res, 400, false, "A valid email and reset token are required");
  }

  // bcrypt only uses the first 72 bytes of a password.
  if (
    typeof newPassword !== "string" ||
    newPassword.length < 8 ||
    Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    return sendResponse(
      res,
      400,
      false,
      "Password must be at least 8 characters and no more than 72 bytes"
    );
  }

  const tokenHash = hashToken(resetToken);
  const admin = await Admins.findOne({
    email,
    isActive: true,
    passwordResetTokenHash: tokenHash,
    passwordResetTokenExpiresAt: { $gt: new Date() },
  });

  if (!admin) {
    return sendResponse(res, 400, false, "Invalid or expired password reset token");
  }

  const passwordHash = await hashPassword(newPassword);
  const updateResult = await Admins.updateOne(
    {
      _id: admin._id,
      isActive: true,
      passwordResetTokenHash: tokenHash,
      passwordResetTokenExpiresAt: { $gt: new Date() },
    },
    {
      $set: { password: passwordHash, refreshTokenHash: null },
      $unset: RESET_FIELDS_TO_UNSET,
    }
  );

  if (updateResult.modifiedCount !== 1) {
    return sendResponse(res, 400, false, "Invalid or expired password reset token");
  }

  sendResponse(res, 200, true, "Password reset successfully");
}
