import jwt from "jsonwebtoken";
import { HTTP_STATUS_CODES } from "../constants/http.constants.js";
import ApiError from "../utils/ApiError.js";

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      throw new ApiError(HTTP_STATUS_CODES.UNAUTHORIZED, "Missing token");
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: payload.sub,
      email: payload.email,
    };

    next();
  } catch (e) {
    next(
      new ApiError(
        HTTP_STATUS_CODES.UNAUTHORIZED,
        e?.message || "Invalid/expired token",
      ),
    );
  }
};

export default authMiddleware;
