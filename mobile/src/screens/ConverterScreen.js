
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
import { StatusBar } from 'expo-status-bar'
import { Picker } from '@react-native-picker/picker'
import api from '../services/api'

export default function ConverterScreen({ navigation }) {
  const [amount, setAmount] = useState('1')
  const [currencies, setCurrencies] = useState([])
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('PKR')
  const [result, setResult] = useState(null)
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

  const convert = async () => {
    const numericAmount = Number(amount)

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than zero.')
      setResult(null)
      return
    }

    try {
      setLoading(true)
      setError('')
      setResult(null)

      const response = await api.post('/currency/convert', {
        amount: numericAmount,
        from,
        to,
      })

      setResult(response.data.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Conversion failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const swapCurrencies = () => {
    setFrom(to)
    setTo(from)
    setResult(null)
    setError('')
  }

  if (loadingCurrencies) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading currencies...</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar style="dark" />

      <Text style={styles.title}>Currency Converter</Text>
      <Text style={styles.subtitle}>
        Convert currencies using live exchange rates
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.amountInput}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="Enter amount"
        />

        <Text style={styles.label}>From Currency</Text>
        <View style={styles.pickerContainer}>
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

        <TouchableOpacity style={styles.swapButton} onPress={swapCurrencies}>
          <Text style={styles.swapText}>⇅ Swap Currencies</Text>
        </TouchableOpacity>

        <Text style={styles.label}>To Currency</Text>
        <View style={styles.pickerContainer}>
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

        <TouchableOpacity
          style={styles.convertButton}
          onPress={convert}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.convertText}>Convert Now</Text>
          )}
        </TouchableOpacity>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>Converted Amount</Text>
            <Text style={styles.resultAmount}>
              {result.result} {result.to}
            </Text>
            <Text style={styles.resultDetail}>
              {result.amount} {result.from} = {result.result} {result.to}
            </Text>
            <Text style={styles.rate}>
              Exchange Rate: 1 {result.from} = {Number(result.rate).toFixed(6)} {result.to}
            </Text>
            <Text style={styles.date}>
              Provider Date: {result.providerDate}
            </Text>
          </View>
        )}
      </View>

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
  title: { fontSize: 25, fontWeight: '800', color: '#172033' },
  subtitle: { color: '#64748b', marginTop: 7, marginBottom: 22 },
  card: { backgroundColor: '#ffffff', padding: 18, borderRadius: 16 },
  label: { color: '#334155', fontWeight: '700', marginBottom: 8, marginTop: 12 },
  amountInput: {
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 15,
    fontSize: 20,
    color: '#172033',
  },
  pickerContainer: {
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 8,
  },
  swapButton: {
    alignSelf: 'center',
    padding: 12,
    backgroundColor: '#dbeafe',
    borderRadius: 10,
    marginVertical: 5,
  },
  swapText: { color: '#1d4ed8', fontWeight: '700' },
  convertButton: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 22,
  },
  convertText: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  resultCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 18,
    marginTop: 20,
  },
  resultLabel: { color: '#475569', fontWeight: '600' },
  resultAmount: {
    color: '#1d4ed8',
    fontSize: 27,
    fontWeight: '800',
    marginVertical: 8,
  },
  resultDetail: { color: '#334155', marginTop: 5 },
  rate: { color: '#475569', fontSize: 12, marginTop: 12 },
  date: { color: '#64748b', fontSize: 11, marginTop: 8 },
  error: { color: '#dc2626', marginTop: 15 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#64748b' },
  backButton: { padding: 18, alignItems: 'center' },
  backText: { color: '#2563eb', fontWeight: '700' },
})
