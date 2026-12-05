const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");

const {
  generateAccessToken,
  generateRefreshToken,
} = require("../config/jwt");

const { hashToken } = require("../utils/tokenUtils");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const googleLogin = async (req, res, next) => {
  try {
    const { idToken } = req.body;

    if (!idToken || typeof idToken !== "string") {
  return res.status(400).json({
    success: false,
    message: "A valid Google ID token is required.",
  });
}

    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload.email || !payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Google email is not verified.",
      });
    }

    let user = await User.findOne({ googleId: payload.sub });

    if (!user) {
      const existingUser = await User.findOne({
        email: payload.email.toLowerCase(),
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message:
            "An account with this email already exists. Please login using your existing method.",
        });
      }

      user = await User.create({
        name: payload.name || "Google User",
        email: payload.email.toLowerCase(),
        googleId: payload.sub,
        authProvider: "google",
        isEmailVerified: true,
        profilePicture: payload.picture || null,
      });
    }

const accessToken = generateAccessToken(
  user._id.toString(),
  user.role
);

const refreshToken = generateRefreshToken(
  user._id.toString()
);

    user.refreshTokenHash = hashToken(refreshToken);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Google login successful.",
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

module.exports = { googleLogin };

