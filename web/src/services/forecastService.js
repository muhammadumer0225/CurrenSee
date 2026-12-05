
import api from './api'

export const getForecast = async ({
  from = 'USD',
  to = 'PKR',
  horizons = [1, 7, 30],
}) => {
  const response = await api.get('/forecast', {
    params: {
      from,
      to,
      horizons,
    },
    paramsSerializer: {
      serialize: (params) => {
        const query = new URLSearchParams()
        query.set('from', params.from)
        query.set('to', params.to)
        params.horizons.forEach((horizon) => {
          query.append('horizons', horizon)
        })
        return query.toString()
      },
    },
  })

  return response.data
}
