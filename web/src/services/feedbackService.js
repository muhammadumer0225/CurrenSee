import api from './api'

export const submitFeedback = async (feedback) => {
  const response = await api.post('/feedback', feedback)
  return response.data
}

export const getFeedbacks = async (page = 1, limit = 10) => {
  const response = await api.get('/feedback', {
    params: { page, limit },
  })
  return response.data
}
