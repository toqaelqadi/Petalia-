import { Router } from "express";
import asyncHandler from "../../../../utils/asyncHandler.js";
import { UserAuth } from "../../../../middleware/UserAuth.js";
import { getInventory, updateProductStock } from "../handlers/inventory.handlers.js";
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  getProductById,
  getProducts,
  updateProduct,
} from "../handlers/products.handlers.js";

const routes = Router();

/**
 * @swagger
 * /api/products/inventory:
 *   get:
 *     operationId: getProductInventory
 *     summary: Get product inventory
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Inventory retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InventoryListResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/inventory", UserAuth, asyncHandler(getInventory));

/**
 * @swagger
 * /api/products/{id}/stock:
 *   patch:
 *     operationId: updateProductStock
 *     summary: Set product stock
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StockUpdateRequest'
 *     responses:
 *       '200':
 *         description: Stock updated.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InventoryUpdateResponse'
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
routes.patch("/:id/stock", UserAuth, asyncHandler(updateProductStock));

/**
 * @swagger
 * /api/products/admin:
 *   get:
 *     operationId: getAdminProducts
 *     summary: Get active and inactive products for dashboard management
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Non-deleted products retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductListResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 */
routes.get("/admin", UserAuth, asyncHandler(getAdminProducts));

/**
 * @swagger
 * /api/products:
 *   get:
 *     operationId: getProducts
 *     summary: Get all products
 *     tags: [Products]
 *     responses:
 *       '200':
 *         description: Products retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductListResponse'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/", asyncHandler(getProducts));

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     operationId: getProductById
 *     summary: Get a product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ID.
 *     responses:
 *       '200':
 *         description: Product retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.get("/:id", asyncHandler(getProductById));

/**
 * @swagger
 * /api/products:
 *   post:
 *     operationId: createProduct
 *     summary: Create a product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductRequest'
 *     responses:
 *       '201':
 *         description: Product created.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductMutationResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
routes.post("/", UserAuth, asyncHandler(createProduct));

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     operationId: updateProduct
 *     summary: Update a product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProductRequest'
 *     responses:
 *       '200':
 *         description: Product updated.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductMutationResponse'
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
routes.put("/:id", UserAuth, asyncHandler(updateProduct));

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     operationId: deleteProduct
 *     summary: Delete a product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ID.
 *     responses:
 *       '200':
 *         description: Product deleted.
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
routes.delete("/:id", UserAuth, asyncHandler(deleteProduct));

export default routes;
