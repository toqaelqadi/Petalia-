import { sendResponse } from "../utils/helper.js";

export function notFound(req, res, next) {
  sendResponse(res, 404, false, `Route not found: ${req.originalUrl}`);
}
