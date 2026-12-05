
import api from './api'

export const getRateAlerts = async () => {
  const response = await api.get('/alerts')
  return response.data
}

export const createRateAlert = async (alertData) => {
  const response = await api.post('/alerts', alertData)
  return response.data
}

export const updateRateAlert = async (id, updates) => {
  const response = await api.patch(`/alerts/${id}`, updates)
  return response.data
}

export const deleteRateAlert = async (id) => {
  const response = await api.delete(`/alerts/${id}`)
  return response.data
}

export const getNotifications = async (page = 1, limit = 10) => {
  const response = await api.get('/notifications', {
    params: { page, limit },
  })
  return response.data
}

export const markNotificationRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`)
  return response.data
}

export const markAllNotificationsRead = async () => {
  const response = await api.patch('/notifications/read-all')
  return response.data
}
