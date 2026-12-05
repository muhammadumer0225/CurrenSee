import api from './api'

export const getFinancialNews = async () => {
  const response = await api.get('/news')
  return response.data.data
}
