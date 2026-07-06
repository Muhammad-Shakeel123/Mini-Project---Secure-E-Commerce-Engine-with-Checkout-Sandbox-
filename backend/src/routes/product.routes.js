import { Router } from "express";
import { validateZod } from "../middlewares/zod.middleware.js";
import {
  createProductSchema,
  productIdParamSchema,
  updateProductSchema,
} from "../schemas/product.schema.js";
import {
  create,
  getAll,
  getById,
  remove,
  update,
} from "../controllers/product.controller.js";

const router = Router();

/**
 * @swagger
 * /product/:
 *   get:
 *     tags:
 *       - Product
 *     summary: Get all products
 *     description: No authentication required.
 *     responses:
 *       200:
 *         description: Products fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Products fetched
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.get("/", getAll);

/**
 * @swagger
 * /product/create:
 *   post:
 *     tags:
 *       - Product
 *     summary: Create a new product
 *     description: 'Requires a valid Bearer token in the Authorization header. Format: `Authorization: Bearer <your_jwt_token>`'
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - inventoryCount
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               inventoryCount:
 *                 type: number
 *           example:
 *             name: Laptop
 *             price: 999.99
 *             inventoryCount: 10
 *     responses:
 *       201:
 *         description: Product created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 201
 *                 message:
 *                   type: string
 *                   example: Product created
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.post("/create", validateZod(createProductSchema), create);

/**
 * @swagger
 * /product/get:
 *   post:
 *     tags:
 *       - Product
 *     summary: Get a product by id
 *     description: 'Requires a valid Bearer token in the Authorization header. Format: `Authorization: Bearer <your_jwt_token>`'
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *           example:
 *             productId: "6a4a54555d0e8e431a424d80"
 *     responses:
 *       200:
 *         description: Product fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Product fetched
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.post("/get", validateZod(productIdParamSchema), getById);

/**
 * @swagger
 * /product/update:
 *   patch:
 *     tags:
 *       - Product
 *     summary: Update a product
 *     description: 'Requires a valid Bearer token in the Authorization header. Format: `Authorization: Bearer <your_jwt_token>`'
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               inventoryCount:
 *                 type: number
 *           example:
 *             productId: "6a4a54555d0e8e431a424d80"
 *             name: Laptop Pro
 *             price: 1099.99
 *     responses:
 *       200:
 *         description: Product updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Product updated
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.patch("/update", validateZod(updateProductSchema), update);

/**
 * @swagger
 * /product/delete:
 *   delete:
 *     tags:
 *       - Product
 *     summary: Delete a product
 *     description: 'Requires a valid Bearer token in the Authorization header. Format: `Authorization: Bearer <your_jwt_token>`'
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *           example:
 *             productId: "6a4a54555d0e8e431a424d80"
 *     responses:
 *       200:
 *         description: Product deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Product deleted
 *                 data:
 *                   type: object
 *                   properties:
 *                     deleted:
 *                       type: boolean
 *                       example: true
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.delete("/delete", validateZod(productIdParamSchema), remove);

export default router;