import crypto from "crypto";
import ApiError from "../utils/ApiError.js";
import { HTTP_STATUS_CODES } from "../constants/http.constants.js";

const secret = () => {
  if (!process.env.PAYMENT_SANDBOX_SECRET) {
    throw new Error("Missing PAYMENT_SANDBOX_SECRET");
  }
  return process.env.PAYMENT_SANDBOX_SECRET;
};

export const createPaymentIntent = ({ items }) => {

  const paymentIntentId = `pi_${crypto.randomBytes(10).toString("hex")}`;

  const payloadForSignature = {
    paymentIntentId,
    items,
  };

  const signature = crypto
    .createHmac("sha256", secret())
    .update(JSON.stringify(payloadForSignature))
    .digest("hex");

  return {
    paymentIntentId,
    clientSecret: `cs_${paymentIntentId}`,
    paymentPayload: {
      ...payloadForSignature,
      signature,
    },
  };
};

export const verifyPaymentPayload = ({ paymentIntentId, paymentPayload }) => {
  if (!paymentPayload?.signature) {
    throw new ApiError(
      HTTP_STATUS_CODES.BAD_REQUEST,
      "Missing payment signature",
    );
  }

  if (paymentPayload.paymentIntentId !== paymentIntentId) {
    throw new ApiError(
      HTTP_STATUS_CODES.BAD_REQUEST,
      "paymentIntentId mismatch",
    );
  }

  const { signature, ...rest } = paymentPayload;
  const expected = crypto
    .createHmac("sha256", secret())
    .update(JSON.stringify(rest))
    .digest("hex");

  if (signature !== expected) {
    throw new ApiError(
      HTTP_STATUS_CODES.BAD_REQUEST,
      "Invalid payment signature",
    );
  }

  return true;
};
