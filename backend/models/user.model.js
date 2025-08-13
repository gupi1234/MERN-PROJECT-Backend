import mongoose, { Schema } from "mongoose";
import validator from "validator";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "please Enter your name"],
      maxlength: [
        25,
        "Invalid name ,Please Enter a name with fewer than 25 chareacters ",
      ],
      minLength: [3, "Name should containd more than 3 chareacters!"],
    },

    email: {
      type: String,
      required: [true, "please Enter your email"],
      unique: true,
      validate: {
        validator: validator.isEmail,
        message: "Please enter a valid email",
      },
    },

    password: {
      type: String,
      required: [true, "please Enter your password"],
      minLength: [8, "password should be grater than 8 chareacters!"],
      select: false,
    },

    avatar: {
      public_id: { type: String, required: true },
      url: { type: String, required: true },
    },

    role: {
      type: String,
      default: "user",
    },

    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true }
);

//password hashing
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  // 1. -updating profile (name,email,image)
  // --hashed password will be hash again ❌
  // 2. -update the password ✅
  this.password = await bcryptjs.hash(this.password, 10);
  next();
});

//Genarate JWT token
userSchema.methods.getJWTToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET_KEY, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

//verify Password
userSchema.methods.verifyPassword = async function (userEnteredPassword) {
  return await bcryptjs.compare(userEnteredPassword, this.password);
};

//Generating  token
userSchema.methods.generatingPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(20).toString("hex");
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 Minutes
  return resetToken;
};

export default mongoose.model("user", userSchema);
