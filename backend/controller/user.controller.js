import handleAsyncError from "../middleware/handleAsyncError.js";
import User from "../models/user.model.js";
import HandleErrors from "../utils/handleError.js";
import { sendToken } from "../utils/JWTToken.js";
import { sendEmail } from "../utils/sendEmail.js";
import crypto from "crypto";

//create a user
export const registerUser = handleAsyncError(async (req, res, next) => {
  const { name, email, password } = req.body;
  const user = await User.create({
    name,
    email,
    password,
    avatar: {
      public_id: "This is the temp id",
      url: "This is the temp url",
    },
  });

  sendToken(user, 200, res);
});

//Loging
export const LoginUser = handleAsyncError(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new HandleErrors("email or password can not be empty", 400));
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new HandleErrors("Invalid Email or Password", 401));
  }

  const isPasswordValid = await user.verifyPassword(password);
  if (!isPasswordValid) {
    return next(new HandleErrors("Invalid Email or Password", 401));
  }

  sendToken(user, 200, res);
});

//logout
export const logout = handleAsyncError(async (req, res, next) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
    httponly: true,
  });

  res.status(200).json({ success: false, message: "Successfully Logged Out" });
});

// forgot password
export const requestPasswordReset = handleAsyncError(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new HandleErrors("user doesn't exist", 400));
  }

  let resetToken;
  try {
    resetToken = user.generatingPasswordResetToken();
    await user.save({ validateBeforeSave: false });
  } catch (error) {
    return next(
      new HandleErrors(
        "could not save reset token, please try again later",
        500
      )
    );
  }

  const resetPasswordURL = `http://localhost/api/v1/reset/${resetToken}`;

  const message = `Use the following link to reset your password: ${resetPasswordURL} . \n\n this link will expire in 30 minutes. \n\n If you did not request a password reset, please ignore this message.`;

  try {
    //Send Email
    await sendEmail({
      email: user.email,
      subject: "Password Reset Request",
      message,
    });
    res.status(200).json({
      success: true,
      message: `Email is send to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    return next(
      new HandleErrors("Email could not be send, please try again later", 500)
    );
  }
});

//Reset password
export const resetPassword = handleAsyncError(async (req, res, next) => {
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(
      new HandleErrors(
        "reset password token is invalid or has been Expired",
        400
      )
    );
  }

  const { password, confirmPassword } = req.body;
  if (password !== confirmPassword) {
    return next(new HandleErrors(" password doesn't match!", 400));
  }
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  sendToken(user, 200, res);
});

// ----- get user details -----
export const getUserDetails = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user,
  });
});

/// update password
export const updatePassword = handleAsyncError(async (req, res, next) => {
  const { oldPassword, newpassword, confirmPassword } = req.body;
  const user = await User.findById(req.user.id).select("+password");
  const checkPasswordMatch = await user.verifyPassword(oldPassword);
  if (!checkPasswordMatch) {
    return next(new HandleErrors("Old password is incorrect!", 400));
  }
  if (newpassword !== confirmPassword) {
    return next(new HandleErrors("Password does not match!", 400));
  }

  user.password = newpassword;
  await user.save();
  sendToken(user, 200, res);
});

///Updating User Profiles
export const updateProfile = handleAsyncError(async (req, res, next) => {
  const { name, email } = req.body;
  const updateUserDetails = {
    name,
    email,
  };
  const user = await User.findByIdAndUpdate(req.user.id, updateUserDetails, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: "Profile updated successfully..",
    user,
  });
});

///1️⃣ ADMIN- geting User information

export const getUsersList = handleAsyncError(async (req, res, next) => {
  const users = await User.find();

  res.status(200).json({
    success: true,
    users,
  });
});

///2️⃣Admin- geting single User information
export const getSingleUser = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new HandleErrors(`User doesn't exist with the id: ${req.params.id}`, 400)
    );
  }

  res.status(200).json({
    success: true,
    user,
  });
});

///3️⃣ Admin- changing User Role

export const updateUserRole = handleAsyncError(async (req, res, next) => {
  const { role } = req.body;
  const newUserData = { role };
  const user = await User.findByIdAndUpdate(req.params.id, newUserData, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    return next(new HandleErrors(`User doesn't exist`, 400));
  }

  res.status(200).json({
    success: true,
    user,
  });
});

///4️⃣Admin- Delete User Profile

export const deleteUser = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new HandleErrors(`User doesn't exist`, 400));
  }

  await User.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
});
