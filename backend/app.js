import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./configs/swagger.js";
import routes from "./routes/routes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { sendResponse } from "./utils/helper.js";

const app = new express();

// cors
const frontendOrigins = (process.env.FRONTEND_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cookieParser());
app.use(
  frontendOrigins.length
    ? cors({ origin: frontendOrigins, credentials: true })
    : cors()
);

// express json
app.use(express.json());

// swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * /:
 *   get:
 *     operationId: getServiceHealth
 *     summary: Check whether the Petalia backend is running
 *     tags: [Dashboard]
 *     responses:
 *       '200':
 *         description: Backend is running.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message]
 *               properties:
 *                 success:
 *                   type: boolean
 *                   enum: [true]
 *                 message:
 *                   type: string
 */
app.get("/", (req, res) => {
  sendResponse(res, 200, true, "Petalia Backend is running successfully");
});

// routes
app.use("/api", routes);

// not found must come after routes
app.use(notFound);

// errors
app.use(errorHandler);

export default app;
