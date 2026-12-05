const User = require("../models/User");

// Get logged-in user's profile
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select(
      "name email role authProvider isEmailVerified profilePicture createdAt updatedAt"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully.",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Update logged-in user's profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (name !== undefined) {
      user.name = name;
    }

      if (email !== undefined && email !== user.email) {
      if (user.authProvider === "google") {
        return res.status(400).json({
          success: false,
          message: "Google account email cannot be changed here.",
        })
      }

      const existingUser = await User.findOne({ email })

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered.",
        })
      }

      user.email = email
      user.isEmailVerified = false
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        authProvider: user.authProvider,
        isEmailVerified: user.isEmailVerified,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.userId).select("+password");

    if (!user || user.authProvider !== "local") {
      return res.status(400).json({
        success: false,
        message: "Password change is not available for this account.",
      });
    }

    const isPasswordCorrect = await user.comparePassword(currentPassword);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    user.password = newPassword;
    user.refreshTokenHash = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};