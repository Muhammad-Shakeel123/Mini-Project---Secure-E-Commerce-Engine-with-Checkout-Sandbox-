import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import { validateZod } from "../middlewares/zod.middleware.js";
import {
  addToCart,
  updateCartItem,
  removeFromCart,
  getCart,
} from "../controllers/cart.controller.js";
import {
  addToCartSchema,
  updateCartItemSchema,
  removeFromCartSchema,
} from "../schemas/cart.schema.js";

const router = Router();

router.use(authMiddleware);

/**
 * @swagger
 * /cart/add:
 *   post:
 *     tags:
 *       - Cart
 *     summary: Add an item to cart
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
 *               - quantity
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: number
 *           example:
 *             productId: "6a4a57ac5d0e8e431a424d81"
 *             quantity: 2
 *     responses:
 *       200:
 *         description: Added to cart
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
 *                   example: Added to cart
 *                 data:
 *                   $ref: '#/components/schemas/Cart'
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.post("/add", validateZod(addToCartSchema), addToCart);

/**
 * @swagger
 * /cart/update:
 *   post:
 *     tags:
 *       - Cart
 *     summary: Update quantity of an item in cart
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
 *               - quantity
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: number
 *           example:
 *             productId: "6a4a57ac5d0e8e431a424d81"
 *             quantity: 3
 *     responses:
 *       200:
 *         description: Cart updated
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
 *                   example: Cart updated
 *                 data:
 *                   $ref: '#/components/schemas/Cart'
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.post("/update", validateZod(updateCartItemSchema), updateCartItem);

/**
 * @swagger
 * /cart/remove:
 *   post:
 *     tags:
 *       - Cart
 *     summary: Remove an item from cart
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
 *             productId: "6a4a57ac5d0e8e431a424d81"
 *     responses:
 *       200:
 *         description: Removed from cart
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
 *                   example: Removed from cart
 *                 data:
 *                   $ref: '#/components/schemas/Cart'
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.post("/remove", validateZod(removeFromCartSchema), removeFromCart);

/**
 * @swagger
 * /cart/:
 *   get:
 *     tags:
 *       - Cart
 *     summary: Get the current user's cart
 *     description: 'Requires a valid Bearer token in the Authorization header. Format: `Authorization: Bearer <your_jwt_token>`'
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart fetched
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
 *                   example: Cart
 *                 data:
 *                   $ref: '#/components/schemas/Cart'
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.get("/", getCart);

export default router;