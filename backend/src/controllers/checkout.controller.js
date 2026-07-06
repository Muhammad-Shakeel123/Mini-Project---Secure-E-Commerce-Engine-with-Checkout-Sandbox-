import ApiResponse from "../utils/ApiResponse.js";
import { HTTP_STATUS_CODES } from "../constants/http.constants.js";
import {
  createPaymentIntentForUser,
  confirmCheckout,
} from "../services/checkout.service.js";

import asyncHandler from "../utils/AsyncHandler.js";

export const createIntent = asyncHandler(async (req, res) => {
  const result = await createPaymentIntentForUser(req);

  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(
      new ApiResponse(HTTP_STATUS_CODES.OK, "PaymentIntent created", result),
    );
});

export const confirm = asyncHandler(async (req, res) => {
  const result = await confirmCheckout(req);

  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Checkout confirmed", result));
});
