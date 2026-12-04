import { Router } from "express";
import asyncHandler from "../../../../utils/asyncHandler.js";
import { UserAuth } from "../../../../middleware/UserAuth.js";
import {
  createDeliveryArea,
  deleteDeliveryArea,
  getAdminDeliveryAreas,
  getDeliveryAreas,
  updateDeliveryArea,
} from "../handlers/deliveryAreas.handlers.js";

const routes = Router();

/**
 * @swagger
 * /api/delivery-areas:
 *   get:
 *     operationId: getDeliveryAreas
 *     summary: Get all delivery areas
 *     tags: [Delivery Areas]
 *     responses:
 *       '200':
 *         description: Delivery areas retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeliveryAreaListResponse'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/", asyncHandler(getDeliveryAreas));

/**
 * @swagger
 * /api/delivery-areas/admin:
 *   get:
 *     operationId: getAdminDeliveryAreas
 *     summary: Get active and inactive delivery areas for dashboard management
 *     tags: [Delivery Areas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Non-deleted delivery areas retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeliveryAreaListResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 */
routes.get("/admin", UserAuth, asyncHandler(getAdminDeliveryAreas));

/**
 * @swagger
 * /api/delivery-areas:
 *   post:
 *     operationId: createDeliveryArea
 *     summary: Create a delivery area
 *     tags: [Delivery Areas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDeliveryAreaRequest'
 *     responses:
 *       '201':
 *         description: Delivery area created.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeliveryAreaMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '409':
 *         $ref: '#/components/responses/Conflict'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/", UserAuth, asyncHandler(createDeliveryArea));

/**
 * @swagger
 * /api/delivery-areas/{id}:
 *   put:
 *     operationId: updateDeliveryArea
 *     summary: Update a delivery area
 *     tags: [Delivery Areas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Delivery area MongoDB ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateDeliveryAreaRequest'
 *     responses:
 *       '200':
 *         description: Delivery area updated.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeliveryAreaMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '409':
 *         $ref: '#/components/responses/Conflict'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.put("/:id", UserAuth, asyncHandler(updateDeliveryArea));

/**
 * @swagger
 * /api/delivery-areas/{id}:
 *   delete:
 *     operationId: deleteDeliveryArea
 *     summary: Delete a delivery area
 *     tags: [Delivery Areas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Delivery area MongoDB ID.
 *     responses:
 *       '200':
 *         description: Delivery area deleted.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.delete("/:id", UserAuth, asyncHandler(deleteDeliveryArea));

export default routes;
