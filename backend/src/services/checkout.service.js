import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { HTTP_STATUS_CODES } from "../constants/http.constants.js";
import Cart from "../models/Cart.model.js";
import Product from "../models/Product.model.js";
import Order from "../models/Order.model.js";
import {
  createPaymentIntent,
  verifyPaymentPayload,
} from "./paymentSandbox.service.js";

const cartItemsFromCart = (cart) => {
  return cart.items.map((i) => ({
    productId: String(i.productId),
    quantity: i.quantity,
  }));
};

export const createPaymentIntentForUser = async (req) => {
  const userId = req.user.id;
  const cart = await Cart.findOne({ userId });
  if (!cart || cart.items.length === 0) {
    throw new ApiError(HTTP_STATUS_CODES.BAD_REQUEST, "Cart is empty");
  }

  // Ignore client items and always use DB cart to prevent tampering.
  return createPaymentIntent({ items: cartItemsFromCart(cart) });
};

export const confirmCheckout = async (req) => {
  const userId = req.user.id;
  const { paymentIntentId, items, paymentPayload } = req.body;

  verifyPaymentPayload({ paymentIntentId, paymentPayload });

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const cart = await Cart.findOne({ userId }).session(session);
    if (!cart || cart.items.length === 0) {
      throw new ApiError(HTTP_STATUS_CODES.BAD_REQUEST, "Cart is empty");
    }

    const cartView = cartItemsFromCart(cart);
    const normalize = (arr) =>
      arr
        .map((x) => ({ productId: String(x.productId), quantity: x.quantity }))
        .sort((a, b) => a.productId.localeCompare(b.productId));
    const a = normalize(cartView);
    const b = normalize(items);

    if (
      a.length !== b.length ||
      a.some(
        (x, idx) =>
          x.productId !== b[idx].productId || x.quantity !== b[idx].quantity,
      )
    ) {
      throw new ApiError(
        HTTP_STATUS_CODES.BAD_REQUEST,
        "Checkout items do not match cart",
      );
    }

    const productIds = cart.items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds } }).session(
      session,
    );
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    for (const item of cart.items) {
      const p = productMap.get(String(item.productId));
      if (!p)
        throw new ApiError(HTTP_STATUS_CODES.NOT_FOUND, "Product not found");
      if (p.inventoryCount < item.quantity) {
        throw new ApiError(
          HTTP_STATUS_CODES.BAD_REQUEST,
          `Insufficient inventory for product ${p._id}`,
        );
      }
    }

    for (const item of cart.items) {
      const p = productMap.get(String(item.productId));
      await Product.updateOne(
        { _id: item.productId, inventoryCount: { $gte: item.quantity } },
        { $inc: { inventoryCount: -item.quantity } },
      ).session(session);
    }

    let subtotal = 0;
    const orderItems = cart.items.map((ci) => {
      const p = productMap.get(String(ci.productId));
      subtotal += p.price * ci.quantity;
      return {
        productId: ci.productId,
        quantity: ci.quantity,
        priceAtPurchase: p.price,
      };
    });

    const order = await Order.create(
      [
        {
          userId,
          items: orderItems,
          subtotal,
          total: subtotal,
          paymentStatus: "paid",
          paymentIntentId,
        },
      ],
      { session },
    );

    cart.items = [];
    await cart.save({ session });

    return {
      orderId: order[0]._id,
      paymentStatus: "paid",
    };
  } catch (e) {
    await session.abortTransaction();
    throw e;
  } finally {
    session.endSession();
  }
};
