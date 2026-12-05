
const RateAlert = require("../models/RateAlert");

const createAlert = async (req, res, next) => {
  try {
    const { from, to, targetRate, condition } = req.body;

    if (
      typeof from !== "string" ||
      typeof to !== "string" ||
      !/^[A-Z]{3}$/.test(from) ||
      !/^[A-Z]{3}$/.test(to) ||
      from === to ||
      typeof targetRate !== "number" ||
      !Number.isFinite(targetRate) ||
      targetRate <= 0 ||
      !["above", "below"].includes(condition)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid currencies, target rate and condition.",
      });
    }

    const alert = await RateAlert.create({
      user: req.user.userId,
      from,
      to,
      targetRate,
      condition,
    });

    res.status(201).json({
      success: true,
      message: "Rate alert created successfully.",
      data: alert,
    });
  } catch (error) {
    next(error);
  }
};

const getAlerts = async (req, res, next) => {
  try {
    const alerts = await RateAlert.find({
      user: req.user.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: alerts,
    });
  } catch (error) {
    next(error);
  }
};

const updateAlert = async (req, res, next) => {
  try {
    const { targetRate, condition, isActive } = req.body;

    const updates = {};

    if (targetRate !== undefined) {
      if (
        typeof targetRate !== "number" ||
        !Number.isFinite(targetRate) ||
        targetRate <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Target rate must be a positive number.",
        });
      }
      updates.targetRate = targetRate;
    }

    if (condition !== undefined) {
      if (!["above", "below"].includes(condition)) {
        return res.status(400).json({
          success: false,
          message: "Invalid alert condition.",
        });
      }
      updates.condition = condition;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean.",
        });
      }
      updates.isActive = isActive;

      if (isActive) {
        updates.isTriggered = false;
        updates.triggeredAt = null;
      }
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    const alert = await RateAlert.findOneAndUpdate(
      { _id: req.params.id, user: req.user.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Rate alert not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Rate alert updated successfully.",
      data: alert,
    });
  } catch (error) {
    next(error);
  }
};

const deleteAlert = async (req, res, next) => {
  try {
    const alert = await RateAlert.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Rate alert not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Rate alert deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAlert,
  getAlerts,
  updateAlert,
  deleteAlert,
};
