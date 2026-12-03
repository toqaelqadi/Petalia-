import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

const PASSWORD_HASH_ROUNDS = 10;

export function sendResponse(res, code, success, message, data = []) {
  res.status(code).json({
    success,
    message,
    data,
  });
}

export async function hashPassword(password) {
  const hashPass = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);
  return hashPass;
}

export async function isPasswordValid(enteredPass, savedPass) {
  return bcrypt.compare(enteredPass, savedPass);
}

export function generateToken(admin) {
  return jwt.sign(
    { userId: admin._id, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
}

export function generateRefreshToken(admin) {
  return jwt.sign(
    { userId: admin._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN }
  );
}

// Refresh and reset tokens are stored hashed, never as plain text.
export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Copies only the allowed keys that were actually sent, so clients cannot update other fields.
export function pickFields(payload, allowedFields) {
  const data = payload && typeof payload === "object" && !Array.isArray(payload) ? payload : {};
  const picked = {};
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      picked[field] = data[field];
    }
  }
  return picked;
}
