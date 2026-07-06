import { HTTP_STATUS_CODES } from "../constants/http.constants.js";

export const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      const validationResult = schema.safeParse(req.body);
      if (!validationResult.success) {
        const errorMessages = validationResult.error.errors
          .map((err) => err.message)
          .join(", ");
        return res.status(HTTP_STATUS_CODES.BAD_REQUEST).json({ success: false, message: errorMessages });
      }
      next();
    } catch (error) {
      return res
        .status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR)
        .json({ success: false, message: "Internal Server Error" });
    }
  };
};
