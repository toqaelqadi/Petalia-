import { Router } from "express";
import asyncHandler from "../../../../utils/asyncHandler.js";
import { UserAuth } from "../../../../middleware/UserAuth.js";
import { createOrder, getOrders, updateOrderStatus } from "../handlers/orders.handlers.js";

const routes = Router();

/**
 * @swagger
 * /api/orders:
 *   post:
 *     operationId: createOrder
 *     summary: Create an order
 *     description: Public endpoint. Orders require an existing, unblocked client, an active delivery area, and available products.
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderRequest'
 *     responses:
 *       '201':
 *         description: Order created.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderMutationResponse'
 *       '400':
 *         description: Required fields are missing or an ID, quantity, delivery area, or product is invalid or unavailable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         description: Client not found.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/", asyncHandler(createOrder));

/**
 * @swagger
 * /api/orders:
 *   get:
 *     operationId: getOrders
 *     summary: Get all orders
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Orders retrieved with populated client and delivery area.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderListResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/", UserAuth, asyncHandler(getOrders));

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     operationId: updateOrderStatus
 *     summary: Update an order status
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order MongoDB ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrderStatusRequest'
 *     responses:
 *       '200':
 *         description: Order status updated.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.patch("/:id/status", UserAuth, asyncHandler(updateOrderStatus));

export default routes;
