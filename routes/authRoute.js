const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");
const loginLimiter = require("../config/rateLimit");
const {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  verifiedEmail,
  resendEmailVerifiedToken,
  getUsers,
  getUser,
  getUserById,
} = require("../controllers/authController");
const { auth, refreshToken, logout } = require("../middlewares/authMiddleware");
const authorize = require("../middlewares/authorize");

router.post("/register", upload.single("passport"), registerUser);
router.get("/verify-email/:token", verifiedEmail);

router.post("/login", loginLimiter, loginUser);

router.get("/profile", auth, getUser);
router.get("/profile/:id", getUserById);
router.get("/users-profile", auth, authorize("admin"), getUsers);
router.post("/refresh-token", refreshToken);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:resetToken", resetPassword);
router.post("/resend-email-token", resendEmailVerifiedToken);

router.post("/logout", auth, logout);

module.exports = router;
