import { HTTP_STATUS_CODES } from "../constants/http.constants.js";

export const errorHandler = (err, req, res, next) => {
  console.log("\n========================================");
  console.log("🚨 ERROR OCCURRED");
  console.log("========================================");

  console.log("Message:");
  console.error(err.message);

  console.log("\nStatus Code:");
  console.error(err.statusCode || HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR);

  console.log("\nRequest:");
  console.log(`${req.method} ${req.originalUrl}`);

  console.log("\nRequest Body:");
  console.log(req.body);

  console.log("\nStack Trace:");
  console.error(err.stack);

  console.log("========================================\n");

  const statusCode =
    err.statusCode || HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR;

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message: err.message || "Internal Server Error",
  });
};