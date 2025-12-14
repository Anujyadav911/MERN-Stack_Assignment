const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  signVerificationToken,
} = require("../utils/tokens");
const { sendMail } = require("../utils/mailer");
const { getRedis } = require("../config/redis");
require("dotenv").config();

const SALT_ROUNDS = 10;

async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing)
      return res.status(409).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const profileImage = req.file ? `/uploads/${req.file.filename}` : null;

    const user = await User.create({
      name,
      email,
      password: hashed,
      profileImage,
      isVerified: false,
    });

    const verificationToken = signVerificationToken({ id: user.id, email: user.email });
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const verificationLink = `${backendUrl}/auth/verify-email?token=${verificationToken}`;

    try {
      await sendMail({
        to: user.email,
        subject: "Verify Your Email Address",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Email Verification</h2>
            <p>Hello ${user.name},</p>
            <p>Thank you for registering! Please verify your email address by clicking the link below:</p>
            <p style="margin: 20px 0;">
              <a href="${verificationLink}" 
                 style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Verify Email Address
              </a>
            </p>
            <p>Or copy and paste this link into your browser:</p>
            <p style="color: #666; word-break: break-all;">${verificationLink}</p>
            <p style="color: #999; font-size: 12px; margin-top: 30px;">
              This link will expire in 24 hours. If you didn't create an account, please ignore this email.
            </p>
          </div>
        `,
      });

      const response = {
        message: "Registration successful! Please check your email to verify your account.",
        verificationLink: verificationLink,
      };

      return res.status(201).json(response);
    } catch (emailErr) {
      console.error("Failed to send verification email:", emailErr);
      return res.status(201).json({
        message: "Registration successful! However, we couldn't send the verification email. Please contact support.",
        verificationLink: verificationLink,
      });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}

async function verifyEmail(req, res) {
  try {
    const { token } = req.query;
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    if (!token) {
      return res.redirect(`${frontendUrl}/verify-email?error=Token missing`);
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (jwtErr) {
      return res.redirect(`${frontendUrl}/verify-email?error=Invalid or expired token`);
    }

    const user = await User.findByPk(payload.id);
    if (!user) {
      return res.redirect(`${frontendUrl}/verify-email?error=User not found`);
    }

    if (user.isVerified) {
      return res.redirect(`${frontendUrl}/verify-email?success=true&message=Email already verified`);
    }

    user.isVerified = true;
    await user.save();

    return res.redirect(`${frontendUrl}/verify-email?success=true&message=Email verified successfully. You can now login.`);
  } catch (err) {
    console.error("Verify email error:", err);
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    return res.redirect(`${frontendUrl}/verify-email?error=Server error during verification`);
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    if (!user.isVerified) {
      return res.status(403).json({ 
        message: "Please verify your email address before logging in. Check your email for the verification link." 
      });
    }

    if (!user.password) {
      return res.status(400).json({ message: "This account uses Google login only" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = signAccessToken({
      id: user.id,
      role: user.role,
      email: user.email,
    });

    const refreshToken = signRefreshToken({ id: user.id });

    const redis = getRedis();
    if (redis) {
      try {
        await redis.set(`refresh:${refreshToken}`, String(user.id), {
          EX: 7 * 24 * 3600,
        });
      } catch (redisErr) {
        console.warn("Redis set failed:", redisErr.message);
      }
    }

    return res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
}

async function googleCallback(req, res) {
  try {
    const user = req.user;

    if (!user) return res.status(400).send("Google auth failed");

    const accessToken = signAccessToken({
      id: user.id,
      role: user.role,
      email: user.email,
    });

    const refreshToken = signRefreshToken({ id: user.id });

    const redis = getRedis();
    if (redis) {
      try {
        await redis.set(`refresh:${refreshToken}`, String(user.id), {
          EX: 7 * 24 * 3600,
        });
      } catch (redisErr) {
        console.warn("Redis set failed:", redisErr.message);
      }
    }

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const redirectUrl = `${frontendUrl}/auth/google/callback?token=${accessToken}&refresh=${refreshToken}&user=${encodeURIComponent(JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
    }))}`;
    
    return res.redirect(redirectUrl);
  } catch (err) {
    console.error("GOOGLE CALLBACK ERROR:", err);
    return res.status(500).send("Server error");
  }
}

async function refreshToken(req, res) {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: "Token required" });

    const payload = verifyRefreshToken(token);

    const redis = getRedis();
    if (redis) {
      try {
        const stored = await redis.get(`refresh:${token}`);
        if (!stored || stored !== String(payload.id)) {
          return res.status(401).json({ message: "Invalid refresh token" });
        }
      } catch (redisErr) {
        console.warn("Redis get failed:", redisErr.message);
      }
    }

    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const newAccess = signAccessToken({
      id: user.id,
      role: user.role,
      email: user.email,
    });

    const newRefresh = signRefreshToken({ id: user.id });

    if (redis) {
      try {
        await redis.del(`refresh:${token}`);
        await redis.set(`refresh:${newRefresh}`, String(user.id), {
          EX: 7 * 24 * 3600,
        });
      } catch (redisErr) {
        console.warn("Redis update failed:", redisErr.message);
      }
    }

    return res.json({
      accessToken: newAccess,
      refreshToken: newRefresh,
    });
  } catch (err) {
    console.error("REFRESH ERROR:", err);
    return res.status(401).json({ message: "Invalid refresh token" });
  }
}

async function requestPasswordReset(req, res) {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user)
      return res.json({ message: "If account exists, reset link sent" });

    const token = jwt.sign({ id: user.id }, process.env.JWT_ACCESS_SECRET, {
      expiresIn: "1h",
    });

    const resetLink = `${process.env.BASE_URL}/auth/reset-password?token=${token}`;

    const { preview } = await sendMail({
      to: user.email,
      subject: "Reset your password",
      html: `
        <p>Reset password:</p>
        <a href="${resetLink}">Click here</a>
      `,
    });

    return res.json({
      message: "If account exists, reset link sent",
      emailPreview: preview || null,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}

async function resetPassword(req, res) {
  try {
    const { token, password } = req.body;

    if (!token) return res.status(400).json({ message: "Token required" });

    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    user.password = hashed;

    await user.save();

    return res.json({ message: "Password updated" });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: "Invalid or expired token" });
  }
}

async function logout(req, res) {
  try {
    const { token } = req.body;

    const redis = getRedis();
    if (token && redis) {
      try {
        await redis.del(`refresh:${token}`);
      } catch (redisErr) {
        console.warn("Redis delete failed:", redisErr.message);
      }
    }

    return res.json({ message: "Logged out" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}

module.exports = {
  register,
  verifyEmail,
  login,
  googleCallback,
  refreshToken,
  requestPasswordReset,
  resetPassword,
  logout,
};
