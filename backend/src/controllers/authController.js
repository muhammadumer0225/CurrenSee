const User = require("../models/User");

const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../config/jwt");

const { hashToken } = require("../utils/tokenUtils");
const transporter = require("../config/mailer");
const { generateResetToken } = require("../utils/tokenUtils");

// Register a new user
const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    // Create user (role is always user)
    const user = new User({
      name,
      email,
      password,
      authProvider: "local",
    });

await user.save();

// Generate email verification token
const verificationToken = generateResetToken();

user.emailVerificationTokenHash = hashToken(verificationToken);
user.emailVerificationExpires = new Date(Date.now() + 15 * 60 * 1000);

// Generate authentication tokens
const accessToken = generateAccessToken(user._id.toString(), user.role);
const refreshToken = generateRefreshToken(user._id.toString());

// Store only refresh token hash
user.refreshTokenHash = hashToken(refreshToken);

await user.save();

// Send verification email without blocking signup
try {
  const verificationLink =
    `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: "Verify Your CurrenSee Email",
    html: `
      <h2>Welcome to CurrenSee!</h2>
      <p>Please verify your email address:</p>
      <a href="${verificationLink}">Verify Email</a>
      <p>This link expires in 15 minutes.</p>
    `,
  });
} catch (emailError) {
  console.error("Signup verification email failed:", emailError.message);
}
    

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          profilePicture: user.profilePicture,
        },
        accessToken,
        refreshToken,
      },
    });
} catch (error) {
  if (error.code === 11000 && error.keyPattern?.email) {
    return res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
  }

  next(error);
}
};



// Login an existing user
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user and include password field
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare entered password with stored hash
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id.toString(), user.role);
    const refreshToken = generateRefreshToken(user._id.toString());

    // Store only refresh token hash
    user.refreshTokenHash = hashToken(refreshToken);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          profilePicture: user.profilePicture,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Refresh access and refresh tokens
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    let decoded;

    // Verify refresh token
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
    }

    // Find user and include stored refresh token hash
    const user = await User.findById(decoded.userId).select("+refreshTokenHash");

    if (!user || !user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    // Compare incoming token hash with stored hash
    if (hashToken(refreshToken) !== user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Refresh token has already been used or is invalid",
      });
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(
      user._id.toString(),
      user.role
    );

    const newRefreshToken = generateRefreshToken(user._id.toString());

    // Rotate refresh token
    user.refreshTokenHash = hashToken(newRefreshToken);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Tokens refreshed successfully",
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Logout user
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    let decoded;

    // Verify refresh token
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
    }

    // Find user and stored refresh token hash
    const user = await User.findById(decoded.userId)
      .select("+refreshTokenHash");

    if (!user || !user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    // Verify that this is the currently active refresh token
    if (hashToken(refreshToken) !== user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    // Invalidate refresh token
    user.refreshTokenHash = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({
      email,
      authProvider: "local",
    });

    // Account exist na karne par bhi same response
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists, a password reset link has been sent.",
      });
    }

    const resetToken = generateResetToken();

    user.passwordResetTokenHash = hashToken(resetToken);
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetLink =
      `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "CurrenSee - Password Reset",
      text: `Use this link to reset your password: ${resetLink}. This link expires in 15 minutes.`,
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested to reset your CurrenSee password.</p>
        <p><a href="${resetLink}">Reset Password</a></p>
        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this, ignore this email.</p>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "If an account exists, a password reset link has been sent.",
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({
      passwordResetTokenHash: hashToken(token),
      passwordResetExpires: { $gt: Date.now() },
      authProvider: "local",
    }).select("+passwordResetTokenHash +passwordResetExpires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link.",
      });
    }

    user.password = newPassword;
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;

    // Purane login sessions invalidate kar do
    user.refreshTokenHash = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password has been reset successfully. Please login again.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
};