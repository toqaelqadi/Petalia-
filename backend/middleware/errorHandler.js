import { sendResponse } from "../utils/helper.js";

function redactSensitiveValues(stack, req) {
  const requestSecrets = [];
  const collectRequestSecrets = (value, key = "") => {
    if (
      typeof value === "string" &&
      /(password|token|secret|otp|credential|api.?key)/i.test(key)
    ) {
      requestSecrets.push(value);
      return;
    }

    if (value && typeof value === "object") {
      for (const [childKey, childValue] of Object.entries(value)) {
        collectRequestSecrets(childValue, childKey);
      }
    }
  };
  collectRequestSecrets(req.body);

  const sensitiveValues = [
    ...requestSecrets,
    req.cookies?.refreshToken,
    req.headers.authorization,
    req.headers.authorization?.replace(/^Bearer\s+/i, ""),
    req.headers.cookie,
    req.headers["x-api-key"],
    ...Object.entries(process.env)
      .filter(([name]) =>
        /(password|pass|secret|token|mongo_uri|database_url|smtp_user|api.?key|private_key)/i.test(
          name
        )
      )
      .map(([, value]) => value),
  ];

  if (process.env.MONGO_URI) {
    try {
      const mongoUri = new URL(process.env.MONGO_URI);
      sensitiveValues.push(
        decodeURIComponent(mongoUri.username),
        decodeURIComponent(mongoUri.password)
      );
    } catch {
      // The complete URI is still redacted if it cannot be parsed.
    }
  }

  const secrets = sensitiveValues
    .filter((value) => typeof value === "string" && value.length > 0)
    .sort((left, right) => right.length - left.length);

  return secrets.reduce(
    (output, secret) => output.split(secret).join("[REDACTED]"),
    stack
  );
}

export function errorHandler(error, req, res, next) {
  if (process.env.NODE_ENV !== "production") {
    const stack =
      error instanceof Error
        ? error.stack || `${error.name}: ${error.message}`
        : String(error);
    console.error(redactSensitiveValues(stack, req));
  }

  let statusCode = error.statusCode || error.status || 500;
  let message =
    statusCode === 500
      ? "Internal server error"
      : error.message;

  if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Malformed JSON request body";
  } else if (error.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  } else if (Number(error.code) === 11000) {
    statusCode = 409;
    message = "A record with the provided unique value already exists";
  } else if (error.name === "ValidationError") {
    statusCode = 400;
    const validationMessages = Object.values(error.errors || {})
      .map((validationError) => validationError.message)
      .filter(Boolean);
    message = validationMessages.length
      ? validationMessages.join("; ")
      : "Request validation failed";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = `Invalid value for ${error.path || "request field"}`;
  }

  sendResponse(res, statusCode, false, message);
}
