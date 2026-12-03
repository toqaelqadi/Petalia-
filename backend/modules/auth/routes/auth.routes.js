import { Router } from "express";
import asyncHandler from "../../../utils/asyncHandler.js";
import { UserAuth } from "../../../middleware/UserAuth.js";
import {
  adminForgetPass,
  adminLogin,
  adminLogout,
  adminRefreshToken,
  adminResetPass,
  adminVerifyOtp,
  adminWho,
} from "../handlers/adminsAuth.handlers.js";

const routes = Router();

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     operationId: loginAdmin
 *     summary: Log in an admin
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       '200':
 *         description: Login successful; the refresh token is also set as an HttpOnly cookie.
 *         headers:
 *           Set-Cookie:
 *             description: HttpOnly refreshToken cookie (secure in production).
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/login", asyncHandler(adminLogin));

/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     operationId: refreshAdminAccessToken
 *     summary: Refresh the admin access token
 *     description: Reads the refreshToken cookie set by login. No request body is used.
 *     tags: [Authentication]
 *     security:
 *       - refreshCookie: []
 *     responses:
 *       '200':
 *         description: Access token refreshed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AccessTokenResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/refresh-token", asyncHandler(adminRefreshToken));

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     operationId: logoutAdmin
 *     summary: Log out an admin
 *     description: Clears the refreshToken cookie; the request body is not used.
 *     tags: [Authentication]
 *     parameters:
 *       - in: cookie
 *         name: refreshToken
 *         required: false
 *         schema:
 *           type: string
 *         description: Refresh token cookie, if present.
 *     responses:
 *       '200':
 *         description: Logout completed.
 *         headers:
 *           Set-Cookie:
 *             description: Clears the refreshToken cookie.
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/logout", asyncHandler(adminLogout));

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     operationId: requestAdminPasswordReset
 *     summary: Request an admin password reset OTP
 *     description: Returns a generic response for valid email addresses so account existence is not disclosed. The OTP is delivered by email, not returned in the response.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordRequest'
 *     responses:
 *       '202':
 *         description: Request accepted; delivery is conditional on an active account and successful email delivery.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ForgotPasswordResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '503':
 *         $ref: '#/components/responses/ServiceUnavailable'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/forgot-password", asyncHandler(adminForgetPass));

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     operationId: verifyAdminPasswordResetOtp
 *     summary: Verify an admin password reset OTP
 *     description: A successful verification consumes the OTP and returns a short-lived resetToken for the reset-password endpoint.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyOtpRequest'
 *     responses:
 *       '200':
 *         description: OTP verified; a one-use reset token is returned.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VerifyOtpResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/verify-otp", asyncHandler(adminVerifyOtp));

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     operationId: resetAdminPassword
 *     summary: Reset an admin password
 *     description: Requires the one-use resetToken returned after successful OTP verification.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordRequest'
 *     responses:
 *       '200':
 *         description: Password reset successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/reset-password", asyncHandler(adminResetPass));

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     operationId: getCurrentAdmin
 *     summary: Get the logged-in admin
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: The admin profile for the access token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CurrentAdminResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/me", UserAuth, asyncHandler(adminWho));

export default routes;
