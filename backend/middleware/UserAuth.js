import jwt from "jsonwebtoken";
import { sendResponse } from "../utils/helper.js";

export async function UserAuth(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendResponse(res, 401, false, "Access token is required");
  }

  const token = authHeader.split(" ")[1];
  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decode.userId;
    req.userRole = decode.role;
    next();
  } catch (e) {
    return sendResponse(res, 401, false, "Invalid or expired access token");
  }
}
