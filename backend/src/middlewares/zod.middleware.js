import { HTTP_STATUS_CODES } from "../constants/http.constants.js";

export const validateZod = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const message = result.error.issues.map((i) => i.message).join(", ");
      return res
        .status(HTTP_STATUS_CODES.BAD_REQUEST)
        .json({ success: false, message });
    }
    req.body = result.data;
    next();
  };
};
