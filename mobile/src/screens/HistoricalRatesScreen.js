
import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native'
import { Picker } from '@react-native-picker/picker'
import api from '../services/api'

export default function HistoricalRatesScreen({ navigation }) {
  const [currencies, setCurrencies] = useState([])
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('PKR')
  const [startDate, setStartDate] = useState('2026-11-01')
  const [endDate, setEndDate] = useState('2026-11-30')
  const [rates, setRates] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingCurrencies, setLoadingCurrencies] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadCurrencies = async () => {
      try {
        const response = await api.get('/currency/currencies')
        const currencyList = response.data.data || []
setCurrencies(currencyList.map((currency) => currency.code))
      } catch (err) {
        setError('Unable to load currencies.')
      } finally {
        setLoadingCurrencies(false)
      }
    }

    loadCurrencies()
  }, [])

  const fetchRates = async () => {
    if (!startDate || !endDate) {
      setError('Please enter both dates.')
      return
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
      startDate > endDate
    ) {
      setError('Enter valid dates in YYYY-MM-DD format.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setRates([])

      const response = await api.get('/currency/history/rates', {
        params: { from, to, startDate, endDate },
      })

      const data = response.data.data.rates

      const rows = Array.isArray(data)
        ? data.map((item) => ({
            date: item.date,
            rate: item.rate ?? item[to],
          }))
        : Object.entries(data || {}).map(([date, value]) => ({
            date,
            rate: typeof value === 'object' ? value[to] : value,
          }))

      setRates(rows)
      if (rows.length === 0) {
        setError('No historical rates found for this date range.')
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to fetch historical rates.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (loadingCurrencies) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.muted}>Loading currencies...</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Historical Rates</Text>
      <Text style={styles.subtitle}>
        Explore exchange rates from previous dates
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>From Currency</Text>
        <View style={styles.picker}>
          <Picker selectedValue={from} onValueChange={setFrom}>
            {currencies.map((code) => (
              <Picker.Item key={code} label={code} value={code} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>To Currency</Text>
        <View style={styles.picker}>
          <Picker selectedValue={to} onValueChange={setTo}>
            {currencies.map((code) => (
              <Picker.Item key={code} label={code} value={code} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Start Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          value={startDate}
          onChangeText={setStartDate}
          placeholder="2026-11-01"
          autoCapitalize="none"
        />

        <Text style={styles.label}>End Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          value={endDate}
          onChangeText={setEndDate}
          placeholder="2026-11-30"
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={fetchRates}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Get Historical Rates</Text>
          )}
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {rates.length > 0 && (
        <View style={styles.results}>
          <Text style={styles.resultTitle}>
            {from} to {to} — Historical Rates
          </Text>

          {rates.map((item, index) => (
            <View key={`${item.date}-${index}`} style={styles.rateRow}>
              <Text style={styles.date}>{item.date}</Text>
              <Text style={styles.rate}>
                {Number(item.rate).toFixed(6)}
              </Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  content: { padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 25, fontWeight: '800', color: '#172033' },
  subtitle: { color: '#64748b', marginTop: 7, marginBottom: 20 },
  card: { backgroundColor: '#ffffff', padding: 17, borderRadius: 15 },
  label: { color: '#334155', fontWeight: '700', marginTop: 13, marginBottom: 7 },
  picker: { backgroundColor: '#f1f5f9', borderRadius: 10, overflow: 'hidden' },
  input: {
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 14,
    color: '#172033',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 22,
  },
  buttonText: { color: '#ffffff', fontWeight: '800' },
  error: { color: '#dc2626', marginTop: 15 },
  results: { backgroundColor: '#ffffff', padding: 16, borderRadius: 14, marginTop: 20 },
  resultTitle: { fontSize: 16, fontWeight: '800', color: '#172033', marginBottom: 10 },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#edf0f5',
  },
  date: { color: '#475569' },
  rate: { color: '#2563eb', fontWeight: '800' },
  backButton: { padding: 18, alignItems: 'center' },
  backText: { color: '#2563eb', fontWeight: '700' },
  muted: { color: '#64748b', marginTop: 10 },
})
