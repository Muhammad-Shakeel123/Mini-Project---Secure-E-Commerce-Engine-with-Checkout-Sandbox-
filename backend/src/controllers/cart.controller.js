import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { HTTP_STATUS_CODES } from "../constants/http.constants.js";
import Cart from "../models/Cart.model.js";
import Product from "../models/Product.model.js";
import asyncHandler from "../utils/AsyncHandler.js";

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  return cart;
};

export const addToCart = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(HTTP_STATUS_CODES.NOT_FOUND, "Product not found");
  }

  const cart = await getOrCreateCart(userId);

  const existing = cart.items.find(
    (i) => String(i.productId) === String(productId),
  );
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({ productId, quantity });
  }

  await cart.save();

  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Added to cart", cart));
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(HTTP_STATUS_CODES.NOT_FOUND, "Product not found");
  }

  const cart = await getOrCreateCart(userId);

  const existing = cart.items.find(
    (i) => String(i.productId) === String(productId),
  );
  if (!existing) {
    throw new ApiError(HTTP_STATUS_CODES.BAD_REQUEST, "Item not in cart");
  }

  existing.quantity = quantity;
  await cart.save();

  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Cart updated", cart));
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { productId } = req.body;

  const cart = await getOrCreateCart(userId);
  cart.items = cart.items.filter(
    (i) => String(i.productId) !== String(productId),
  );
  await cart.save();

  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Removed from cart", cart));
});

export const getCart = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const cart = await getOrCreateCart(userId);

  const populated = await Cart.findById(cart._id).populate("items.productId");

  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Cart", populated));
});
