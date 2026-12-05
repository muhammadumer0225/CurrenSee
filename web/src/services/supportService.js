import api from './api'

export const createSupportTicket = async (ticket) => {
  const response = await api.post('/support', ticket)
  return response.data
}

export const getMySupportTickets = async () => {
  const response = await api.get('/support/my')
  return response.data.data
}

export const getAllSupportTickets = async () => {
  const response = await api.get('/support')
  return response.data.data
}

export const updateSupportTicket = async (id, updates) => {
  const response = await api.patch(`/support/${id}`, updates)
  return response.data
}
