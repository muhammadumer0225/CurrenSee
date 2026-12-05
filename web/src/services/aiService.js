
import api from './api'

// AI Assistant
export const sendAIMessage = async (messages) => {
  const response = await api.post('/ai/chat', { messages })
  return response.data
}

export const getAIUsage = async () => {
  const response = await api.get('/ai/usage')
  return response.data
}

// AI Memory
export const getAIMemories = async () => {
  const response = await api.get('/ai/memory')
  return response.data
}

export const addAIMemory = async (content) => {
  const response = await api.post('/ai/memory', { content })
  return response.data
}

export const updateAIMemory = async (id, content) => {
  const response = await api.patch(`/ai/memory/${id}`, { content })
  return response.data
}

export const deleteAIMemory = async (id) => {
  const response = await api.delete(`/ai/memory/${id}`)
  return response.data
}

export const clearAIMemories = async () => {
  const response = await api.delete('/ai/memory/all')
  return response.data
}

export const updateAIMemoryStatus = async (enabled) => {
  const response = await api.patch('/ai/memory/status', { enabled })
  return response.data
}
