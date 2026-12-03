import { Router } from "express";
import asyncHandler from "../../../../utils/asyncHandler.js";
import { UserAuth } from "../../../../middleware/UserAuth.js";
import { sendResponse } from "../../../../utils/helper.js";
import {
  blockClient,
  createClient,
  deleteClient,
  getClientById,
  getClients,
  unblockClient,
  updateClient,
} from "../handlers/clients.handlers.js";

const routes = Router();

function requireAdmin(req, res, next) {
  if (req.userRole === "admin" || req.userRole === "super_admin") {
    return next();
  }
  return sendResponse(res, 403, false, "Admin access is required");
}

/**
 * @swagger
 * /api/clients:
 *   get:
 *     operationId: getClients
 *     summary: Get all clients
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Clients retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClientListResponse'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/", UserAuth, requireAdmin, asyncHandler(getClients));

/**
 * @swagger
 * /api/clients/{id}:
 *   get:
 *     operationId: getClientById
 *     summary: Get a client by ID
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Client MongoDB ID.
 *     responses:
 *       '200':
 *         description: Client retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClientMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/:id", UserAuth, requireAdmin, asyncHandler(getClientById));

/**
 * @swagger
 * /api/clients:
 *   post:
 *     operationId: createClient
 *     summary: Register a shop client
 *     tags: [Clients]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateClientRequest'
 *     responses:
 *       '201':
 *         description: Client registration completed. This public endpoint only creates a shop client and cannot create admin accounts.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClientMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/", asyncHandler(createClient));

/**
 * @swagger
 * /api/clients/{id}:
 *   put:
 *     operationId: updateClient
 *     summary: Update a client's profile
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Client MongoDB ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateClientRequest'
 *     responses:
 *       '200':
 *         description: Client updated.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClientMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.put("/:id", UserAuth, requireAdmin, asyncHandler(updateClient));

/**
 * @swagger
 * /api/clients/{id}:
 *   delete:
 *     operationId: deleteClient
 *     summary: Delete a client
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Client MongoDB ID.
 *     responses:
 *       '200':
 *         description: Client deleted.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.delete("/:id", UserAuth, requireAdmin, asyncHandler(deleteClient));

/**
 * @swagger
 * /api/clients/{id}/block:
 *   patch:
 *     operationId: blockClient
 *     summary: Block a client
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Client MongoDB ID.
 *     responses:
 *       '200':
 *         description: Client blocked.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClientMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.patch("/:id/block", UserAuth, requireAdmin, asyncHandler(blockClient));

/**
 * @swagger
 * /api/clients/{id}/unblock:
 *   patch:
 *     operationId: unblockClient
 *     summary: Unblock a client
 *     tags: [Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Client MongoDB ID.
 *     responses:
 *       '200':
 *         description: Client unblocked.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClientMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.patch("/:id/unblock", UserAuth, requireAdmin, asyncHandler(unblockClient));

export default routes;
