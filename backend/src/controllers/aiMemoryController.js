const mongoose = require("mongoose");

const {
  getMemories,
  addMemory,
  updateMemory,
  deleteMemory,
  clearMemories,
  setMemoryEnabled,
} = require("../services/ai/aiMemoryService");

const getMyMemories = async (req, res, next) => {
  try {
    const memory = await getMemories(req.user.userId);

    return res.status(200).json({
      success: true,
      data: memory,
    });
  } catch (error) {
    next(error);
  }
};

const createMemory = async (req, res, next) => {
  try {
    const content = req.body.content?.trim();

    if (!content || content.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Memory must contain 1 to 1000 characters.",
      });
    }

    const memory = await addMemory(req.user.userId, content);

    return res.status(201).json({
      success: true,
      data: memory,
    });
  } catch (error) {
    if (error.message === "AI Memory is disabled.") {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

const editMemory = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.memoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid memory ID.",
      });
    }

    const content = req.body.content?.trim();

    if (!content || content.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Memory must contain 1 to 1000 characters.",
      });
    }

    const memory = await updateMemory(
      req.user.userId,
      req.params.memoryId,
      content
    );

    if (!memory) {
      return res.status(404).json({
        success: false,
        message: "Memory not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: memory,
    });
  } catch (error) {
    next(error);
  }
};

const removeMemory = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.memoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid memory ID.",
      });
    }

    const memory = await deleteMemory(
      req.user.userId,
      req.params.memoryId
    );

    if (!memory) {
      return res.status(404).json({
        success: false,
        message: "Memory not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: memory,
    });
  } catch (error) {
    next(error);
  }
};

const removeAllMemories = async (req, res, next) => {
  try {
    const memory = await clearMemories(req.user.userId);

    return res.status(200).json({
      success: true,
      data: memory,
      message: "All memories cleared.",
    });
  } catch (error) {
    next(error);
  }
};

const updateMemoryStatus = async (req, res, next) => {
  try {
    const { enabled } = req.body;

    if (typeof enabled !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Enabled must be true or false.",
      });
    }

    const memory = await setMemoryEnabled(
      req.user.userId,
      enabled
    );

    return res.status(200).json({
      success: true,
      data: memory,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyMemories,
  createMemory,
  editMemory,
  removeMemory,
  removeAllMemories,
  updateMemoryStatus,
};