const SupportTicket = require("../models/SupportTicket");

const createTicket = async (req, res, next) => {
  try {
    const { subject, message, category } = req.body;

    if (!subject?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required.",
      });
    }

    const ticket = await SupportTicket.create({
      user: req.user.userId,
      subject: subject.trim(),
      message: message.trim(),
      category: category || "other",
    });

    res.status(201).json({
      success: true,
      message: "Support ticket created successfully.",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

const getMyTickets = async (req, res, next) => {
  try {
    const tickets = await SupportTicket.find({
      user: req.user.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

const getAllTickets = async (req, res, next) => {
  try {
    const tickets = await SupportTicket.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

const updateTicket = async (req, res, next) => {
  try {
    const { status, adminResponse } = req.body;
    const allowedStatuses = ["open", "in_progress", "resolved", "closed"];

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status.",
      });
    }

    if (
      adminResponse !== undefined &&
      (typeof adminResponse !== "string" || adminResponse.length > 3000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Admin response must be a string of at most 3000 characters.",
      });
    }

    const updates = {};
    if (status !== undefined) updates.status = status;
    if (adminResponse !== undefined) updates.adminResponse = adminResponse.trim();

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "Provide a status or admin response to update.",
      });
    }

    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate("user", "name email");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Support ticket updated successfully.",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTicket,
  getMyTickets,
  getAllTickets,
  updateTicket,
};