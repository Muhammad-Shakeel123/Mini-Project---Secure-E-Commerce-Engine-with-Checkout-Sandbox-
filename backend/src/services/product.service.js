import ApiError from "../utils/ApiError.js";
import { HTTP_STATUS_CODES } from "../constants/http.constants.js";
import Product from "../models/Product.model.js";

export const createProduct = async ({ name, price, inventoryCount }) => {
  const existing = await Product.findOne({ name });
  if (existing) {
    throw new ApiError(
      HTTP_STATUS_CODES.BAD_REQUEST,
      "Product name already exists",
    );
  }

  const product = await Product.create({ name, price, inventoryCount });
  return product;
};

export const getAllProducts = async () => {
  const products = await Product.find({});
  return products;
};

export const getProductById = async (productId) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(HTTP_STATUS_CODES.NOT_FOUND, "Product not found");
  }
  return product;
};

export const updateProduct = async (productId, update) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(HTTP_STATUS_CODES.NOT_FOUND, "Product not found");
  }

  product.name = update.name ?? product.name;
  product.price = update.price ?? product.price;
  product.inventoryCount = update.inventoryCount ?? product.inventoryCount;

  await product.save();
  return product;
};

export const deleteProduct = async (productId) => {
  const result = await Product.deleteOne({ _id: productId });
  if (!result.deletedCount) {
    throw new ApiError(HTTP_STATUS_CODES.NOT_FOUND, "Product not found");
  }
  return { deleted: true };
};
