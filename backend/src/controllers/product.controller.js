import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  updateProduct,
} from "../services/product.service.js";
import { HTTP_STATUS_CODES } from "../constants/http.constants.js";

export const create = asyncHandler(async (req, res) => {
  const product = await createProduct(req.body);
  return res
    .status(HTTP_STATUS_CODES.CREATED)
    .json(
      new ApiResponse(HTTP_STATUS_CODES.CREATED, "Product created", product),
    );
});

export const getAll = asyncHandler(async (req, res) => {
  const products = await getAllProducts();
  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Products fetched", products));
});

export const getById = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await getProductById(productId);
  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Product fetched", product));
});

export const update = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await updateProduct(productId, req.body);
  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Product updated", product));
});

export const remove = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  await deleteProduct(productId);
  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(
      new ApiResponse(HTTP_STATUS_CODES.OK, "Product deleted", {
        deleted: true,
      }),
    );
});
