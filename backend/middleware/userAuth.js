import HandleErrors from "../utils/handleError.js";
import handleAsyncError from "./handleAsyncError.js";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const verifyUserAuth = handleAsyncError(async (req, res, next) => {
  const { token } = req.cookies;
  console.log("token:", token);

  if (!token) {
    return next(
      new HandleErrors(
        "Authentication is missing , please login to access resource",
        401
      )
    );
  }

  const decodedData = jwt.verify(token, process.env.JWT_SECRET_KEY);
  console.log(decodedData);
  req.user = await User.findById(decodedData.id);
  next();
});

export const roleBaseAccess = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new HandleErrors(
          `Role - ${req.user.role} is not allow to the resource`,
          403
        )
      );
    }
    next();
  };
};
