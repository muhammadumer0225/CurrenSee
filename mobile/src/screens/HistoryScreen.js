
import React, { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native'
import api from '../services/api'

export default function HistoryScreen({ navigation }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadHistory = useCallback(async () => {
    try {
      setError('')
      const response = await api.get('/currency/history')
      const payload = response.data.data
      const records = Array.isArray(payload)
        ? payload
        : payload?.history || payload?.conversions || []

      setHistory(records)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load conversion history.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.conversion}>
        {item.amount} {item.from} → {item.result} {item.to}
      </Text>
      <Text style={styles.rate}>
        Rate: {Number(item.rate).toFixed(6)}
      </Text>
      <Text style={styles.date}>
        {item.createdAt
          ? new Date(item.createdAt).toLocaleString()
          : item.providerDate || 'Date unavailable'}
      </Text>
    </View>
  )

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.muted}>Loading history...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Conversion History</Text>
      <Text style={styles.subtitle}>Your previous currency conversions</Text>

      {error ? (
        <View>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity onPress={loadHistory}>
            <Text style={styles.retry}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, index) => item._id || String(index)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No conversions found yet.
            </Text>
          }
        />
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb', padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 25, fontWeight: '800', color: '#172033' },
  subtitle: { color: '#64748b', marginTop: 7, marginBottom: 20 },
  list: { paddingBottom: 20 },
  card: {
    backgroundColor: '#ffffff',
    padding: 17,
    borderRadius: 13,
    marginBottom: 12,
  },
  conversion: { color: '#172033', fontWeight: '800', fontSize: 17 },
  rate: { color: '#2563eb', marginTop: 8, fontSize: 13 },
  date: { color: '#94a3b8', marginTop: 7, fontSize: 11 },
  muted: { color: '#64748b', marginTop: 10 },
  empty: { color: '#64748b', textAlign: 'center', marginTop: 35 },
  error: { color: '#dc2626', marginTop: 20 },
  retry: { color: '#2563eb', fontWeight: 'bold', marginTop: 10 },
  backButton: { padding: 16, alignItems: 'center' },
  backText: { color: '#2563eb', fontWeight: '700' },
})
