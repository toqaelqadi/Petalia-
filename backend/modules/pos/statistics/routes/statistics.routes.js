import { Router } from "express";
import asyncHandler from "../../../../utils/asyncHandler.js";
import { UserAuth } from "../../../../middleware/UserAuth.js";
import { getDashboardOverview } from "../handlers/statistics.handlers.js";

const routes = Router();

/**
 * @swagger
 * /api/dashboard/overview:
 *   get:
 *     operationId: getDashboardOverview
 *     summary: Get dashboard overview statistics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Dashboard statistics retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DashboardOverviewResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/overview", UserAuth, asyncHandler(getDashboardOverview));

export default routes;
