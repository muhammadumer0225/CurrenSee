import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native'
import { Picker } from '@react-native-picker/picker'
import api from '../services/api'

export default function ForecastScreen({ navigation }) {
  const [currencies, setCurrencies] = useState([])
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('PKR')
  const [horizon, setHorizon] = useState(7)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)

  useEffect(() => {
    const loadCurrencies = async () => {
      try {
        const response = await api.get('/currency/currencies')
const list = response.data.data || []
setCurrencies(
  Array.isArray(list)
    ? list.map((currency) =>
        typeof currency === 'string' ? currency : currency.code
      ).filter(Boolean)
    : []
)
      } catch (error) {
        Alert.alert('Error', 'Unable to load currencies.')
      } finally {
        setInitialLoading(false)
      }
    }

    loadCurrencies()
  }, [])

  const getForecast = async () => {
    if (from === to) {
      Alert.alert('Invalid currencies', 'Select two different currencies.')
      return
    }

    try {
      setLoading(true)
      setForecast(null)

      const response = await api.get('/forecast', {
        params: {
          from,
          to,
          horizons: [horizon],
        },
        paramsSerializer: {
          indexes: null,
        },
        timeout: 130000,
      })

      setForecast(response.data)
    } catch (error) {
      Alert.alert(
        'Forecast Error',
        error.response?.data?.message ||
          error.response?.data?.detail ||
          'Unable to generate forecast. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const renderModel = (name, result) => {
    if (!result) return null

    const forecastData = result.forecasts?.[`${horizon}d`]

    if (!forecastData) {
      return (
        <View style={styles.modelCard}>
          <Text style={styles.modelTitle}>{name}</Text>
          <Text style={styles.muted}>Forecast data unavailable.</Text>
        </View>
      )
    }

    return (
      <View style={styles.modelCard}>
        <Text style={styles.modelTitle}>{name}</Text>

        <Text style={styles.rateLabel}>Predicted Rate</Text>
        <Text style={styles.predictedRate}>
          {Number(forecastData.predictedRate).toFixed(4)}
        </Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Last Historical Rate</Text>
          <Text style={styles.detailValue}>
            {Number(forecastData.lastHistoricalRate).toFixed(4)}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Expected Change</Text>
          <Text style={styles.detailValue}>
            {Number(forecastData.changePercent).toFixed(2)}%
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Trend</Text>
          <Text style={styles.detailValue}>
            {forecastData.trend || 'N/A'}
          </Text>
        </View>
      </View>
    )
  }

  if (initialLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back to Dashboard</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Currency Forecast</Text>
        <Text style={styles.subtitle}>
          Explore AI-powered exchange rate predictions.
        </Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>From Currency</Text>
          <View style={styles.pickerBox}>
            <Picker selectedValue={from} onValueChange={setFrom}>
              {currencies.map((currency) => (
                <Picker.Item
                  key={currency}
                  label={currency}
                  value={currency}
                />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>To Currency</Text>
          <View style={styles.pickerBox}>
            <Picker selectedValue={to} onValueChange={setTo}>
              {currencies.map((currency) => (
                <Picker.Item
                  key={currency}
                  label={currency}
                  value={currency}
                />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Forecast Period</Text>
          <View style={styles.horizonRow}>
            {[1, 7, 30].map((days) => (
              <TouchableOpacity
                key={days}
                style={[
                  styles.horizonButton,
                  horizon === days && styles.selectedHorizon,
                ]}
                onPress={() => setHorizon(days)}
              >
                <Text
                  style={[
                    styles.horizonText,
                    horizon === days && styles.selectedHorizonText,
                  ]}
                >
                  {days} Day{days > 1 ? 's' : ''}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.generateButton}
            onPress={getForecast}
            disabled={loading}
          >
            <Text style={styles.generateText}>
              {loading ? 'Generating Forecast...' : 'Generate Forecast'}
            </Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <ActivityIndicator
            size="large"
            color="#2563eb"
            style={styles.loader}
          />
        )}

        {forecast && (
          <>
            <Text style={styles.resultsTitle}>
              {from} → {to} Forecast
            </Text>
            <Text style={styles.resultSubtitle}>
              Prediction for the next {horizon} day{horizon > 1 ? 's' : ''}
            </Text>

            {renderModel('ARIMA Model', forecast.results?.arima)}
            {renderModel('ETS Model', forecast.results?.ets)}

            <Text style={styles.disclaimer}>
              Forecasts are estimates based on historical data, not guaranteed
              future exchange rates.
            </Text>
          </>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
    padding: 18,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  back: {
    color: '#2563eb',
    fontSize: 15,
    marginBottom: 18,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#172033',
  },
  subtitle: {
    color: '#64748b',
    marginTop: 5,
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
  },
  label: {
    fontWeight: '700',
    color: '#172033',
    marginTop: 12,
    marginBottom: 6,
  },
  pickerBox: {
    borderWidth: 1,
    borderColor: '#dbe2ea',
    borderRadius: 9,
    overflow: 'hidden',
  },
  horizonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  horizonButton: {
    flex: 1,
    padding: 11,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    alignItems: 'center',
  },
  selectedHorizon: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  horizonText: {
    color: '#334155',
    fontWeight: '600',
  },
  selectedHorizonText: {
    color: '#fff',
  },
  generateButton: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 20,
  },
  generateText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  loader: {
    marginTop: 25,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#172033',
    marginTop: 24,
  },
  resultSubtitle: {
    color: '#64748b',
    marginTop: 5,
    marginBottom: 12,
  },
  modelCard: {
    backgroundColor: '#fff',
    padding: 17,
    borderRadius: 13,
    marginBottom: 12,
  },
  modelTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172033',
    marginBottom: 15,
  },
  rateLabel: {
    color: '#64748b',
    fontSize: 12,
  },
  predictedRate: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#2563eb',
    marginTop: 5,
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#edf0f5',
  },
  detailLabel: {
    color: '#64748b',
    flex: 1,
  },
  detailValue: {
    color: '#172033',
    fontWeight: '700',
  },
  muted: {
    color: '#64748b',
  },
  disclaimer: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
})
