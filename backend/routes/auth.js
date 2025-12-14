const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const {
  registerValidator,
  loginValidator,
  resetRequestValidator,
  resetPasswordValidator,
} = require("../middlewares/validators");
const authCtrl = require("../controllers/authController");
const passport = require("passport");
require("../config/passport");

router.post(
  "/register",
  (req, res, next) => {
    const contentType = req.headers["content-type"] || "";
    if (contentType.includes("multipart/form-data")) {
      return upload.single("profileImage")(req, res, next);
    }
    next();
  },
  registerValidator,
  authCtrl.register
);

router.get("/verify-email", authCtrl.verifyEmail);
router.post("/login", loginValidator, authCtrl.login);
router.post("/refresh-token", authCtrl.refreshToken);
router.post("/logout", authCtrl.logout);
router.post("/request-password-reset", resetRequestValidator, authCtrl.requestPasswordReset);
router.post("/reset-password", resetPasswordValidator, authCtrl.resetPassword);
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/auth/login" }),
  authCtrl.googleCallback
);

module.exports = router;
