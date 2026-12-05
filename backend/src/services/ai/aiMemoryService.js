const AIMemory = require("../../models/AIMemory");

const getOrCreateMemory = async (userId) => {
  return AIMemory.findOneAndUpdate(
    { userId },
    {
      $setOnInsert: {
        userId,
        enabled: true,
        memories: [],
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );
};

const getMemories = async (userId) => {
  return getOrCreateMemory(userId);
};

const addMemory = async (userId, content) => {
  const memory = await getOrCreateMemory(userId);

  if (!memory.enabled) {
    throw new Error("AI Memory is disabled.");
  }

  memory.memories.push({ content });
  await memory.save();

  return memory;
};

const updateMemory = async (userId, memoryId, content) => {
  const memory = await AIMemory.findOneAndUpdate(
    {
      userId,
      "memories._id": memoryId,
    },
    {
      $set: {
        "memories.$.content": content,
      },
    },
    { new: true, runValidators: true }
  );

  return memory;
};

const deleteMemory = async (userId, memoryId) => {
  return AIMemory.findOneAndUpdate(
    { userId },
    {
      $pull: {
        memories: { _id: memoryId },
      },
    },
    { new: true }
  );
};

const clearMemories = async (userId) => {
  return AIMemory.findOneAndUpdate(
    { userId },
    { $set: { memories: [] } },
    { new: true }
  );
};

const setMemoryEnabled = async (userId, enabled) => {
  return AIMemory.findOneAndUpdate(
    { userId },
    { $set: { enabled } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );
};

module.exports = {
  getMemories,
  addMemory,
  updateMemory,
  deleteMemory,
  clearMemories,
  setMemoryEnabled,
};