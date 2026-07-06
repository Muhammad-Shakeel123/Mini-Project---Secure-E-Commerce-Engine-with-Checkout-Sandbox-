import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import User from "../models/User.model.js";
import { HTTP_STATUS_CODES } from "../constants/http.constants.js";
import asyncHandler from "../utils/AsyncHandler.js";

export const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw new ApiError(HTTP_STATUS_CODES.BAD_REQUEST, "Email already in use");
  }

  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    throw new ApiError(
      HTTP_STATUS_CODES.BAD_REQUEST,
      "Username already in use",
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({ username, email, passwordHash });

  return res.status(HTTP_STATUS_CODES.CREATED).json(
    new ApiResponse(HTTP_STATUS_CODES.CREATED, "User Registered Successfully!", {
      id: user._id,
      username: user.username,
      email: user.email,
    }),
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(HTTP_STATUS_CODES.UNAUTHORIZED, "Invalid credentials");
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new ApiError(HTTP_STATUS_CODES.UNAUTHORIZED, "Invalid credentials");
  }

  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    throw new ApiError(
      HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      "JWT_SECRET missing",
    );
  }

  const token = jwt.sign({ email: user.email }, JWT_SECRET, {
    subject: String(user._id),
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

  return res
    .status(HTTP_STATUS_CODES.OK)
    .json(new ApiResponse(HTTP_STATUS_CODES.OK, "Logged in", { token }));
});
