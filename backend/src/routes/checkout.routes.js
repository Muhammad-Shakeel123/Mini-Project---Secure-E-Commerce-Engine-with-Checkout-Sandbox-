import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import { validateZod } from "../middlewares/zod.middleware.js";
import {
  createPaymentIntentSchema,
  confirmCheckoutSchema,
} from "../schemas/checkout.schema.js";
import { createIntent, confirm } from "../controllers/checkout.controller.js";

const router = Router();

router.use(authMiddleware);

/**
 * @swagger
 * /checkout/intent:
 *   post:
 *     tags:
 *       - Checkout
 *     summary: Create a payment intent using payment sandbox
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
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: number
 *           example:
 *             items:
 *               - productId: "6a4a57ac5d0e8e431a424d81"
 *                 quantity: 2
 *     responses:
 *       200:
 *         description: PaymentIntent created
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
 *                   example: PaymentIntent created
 *                 data:
 *                   type: object
 *                   properties:
 *                     paymentIntentId:
 *                       type: string
 *                       example: pi_0bfc07bfbc68366337d7
 *                     clientSecret:
 *                       type: string
 *                       example: cs_pi_0bfc07bfbc68366337d7
 *                     paymentPayload:
 *                       type: object
 *                       properties:
 *                         paymentIntentId:
 *                           type: string
 *                         items:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               productId:
 *                                 type: string
 *                               quantity:
 *                                 type: number
 *                         signature:
 *                           type: string
 *                           example: 47a5f6df68e0fa022aca549f84086c3eddf04da66d540f5db449c994bbef0a44
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.post("/intent", validateZod(createPaymentIntentSchema), createIntent);

/**
 * @swagger
 * /checkout/confirm:
 *   post:
 *     tags:
 *       - Checkout
 *     summary: Confirm checkout and create an order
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
 *               - paymentIntentId
 *               - items
 *               - paymentPayload
 *             properties:
 *               paymentIntentId:
 *                 type: string
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: number
 *               paymentPayload:
 *                 type: object
 *                 properties:
 *                   paymentIntentId:
 *                     type: string
 *                   items:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         productId:
 *                           type: string
 *                         quantity:
 *                           type: number
 *                   signature:
 *                     type: string
 *           example:
 *             paymentIntentId: "pi_ac3ffbef579a1b8f439a"
 *             items:
 *               - productId: "6a4a57ac5d0e8e431a424d81"
 *                 quantity: 4
 *             paymentPayload:
 *               paymentIntentId: "pi_ac3ffbef579a1b8f439a"
 *               items:
 *                 - productId: "6a4a57ac5d0e8e431a424d81"
 *                   quantity: 4
 *               signature: "6c21c63199204d26adc0cedf033738f3eee6aec608b5c4ce1635cc8afe659cf2"
 *     responses:
 *       200:
 *         description: Checkout confirmed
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
 *                   example: Checkout confirmed
 *                 data:
 *                   type: object
 *                   properties:
 *                     orderId:
 *                       type: string
 *                       example: 6a4aa17bc44bc7e6fbd9ef65
 *                     paymentStatus:
 *                       type: string
 *                       example: paid
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.post("/confirm", validateZod(confirmCheckoutSchema), confirm);

export default router;