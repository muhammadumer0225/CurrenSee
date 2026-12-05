import api from './api'

export const getCurrencies = async () => {
  const response = await api.get('/currency/currencies')
  return response.data.data
}

export const getExchangeRates = async () => {
  const response = await api.get('/currency/rates')
  return response.data.data
}

export const convertCurrency = async (amount, from, to) => {
  const response = await api.post('/currency/convert', {
    amount: Number(amount),
    from,
    to,
  })

  return response.data.data
}

export const getHistoricalRates = async ({
  from,
  to,
  startDate,
  endDate,
}) => {
  const response = await api.get('/currency/history/rates', {
    params: { from, to, startDate, endDate },
  })

  return response.data.data
}


export const getConversionHistory = async (page = 1, limit = 10) => {
  const response = await api.get('/currency/history', {
    params: { page, limit },
  })

  return response.data
}