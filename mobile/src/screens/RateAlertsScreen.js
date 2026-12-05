
import React, { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native'
import { Picker } from '@react-native-picker/picker'
import api from '../services/api'

export default function RateAlertsScreen({ navigation }) {
  const [alerts, setAlerts] = useState([])
  const [currencies, setCurrencies] = useState([])
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('PKR')
  const [targetRate, setTargetRate] = useState('')
  const [condition, setCondition] = useState('above')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const [alertResponse, currencyResponse] = await Promise.all([
        api.get('/alerts'),
        api.get('/currency/currencies'),
      ])

      setAlerts(alertResponse.data.data || [])
      const currencyList = currencyResponse.data.data || []

setCurrencies(
  currencyList.map((currency) =>
    typeof currency === 'string' ? currency : currency.code
  ).filter(Boolean)
)
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Unable to load rate alerts.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const createAlert = async () => {
    const rate = Number(targetRate)

    if (!targetRate.trim() || !Number.isFinite(rate) || rate <= 0) {
      Alert.alert('Invalid rate', 'Enter a valid target rate.')
      return
    }

    if (from === to) {
      Alert.alert('Invalid currencies', 'Select two different currencies.')
      return
    }

    try {
      setSaving(true)

      await api.post('/alerts', {
        from,
        to,
        targetRate: rate,
        condition,
      })

      setTargetRate('')
      Alert.alert('Success', 'Rate alert created successfully.')
      loadData()
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Could not create alert.'
      )
    } finally {
      setSaving(false)
    }
  }

  const toggleAlert = async (alert) => {
    try {
      await api.patch(`/alerts/${alert._id}`, {
        isActive: !alert.isActive,
      })
      loadData()
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Could not update alert.'
      )
    }
  }

  const deleteAlert = (id) => {
    Alert.alert('Delete Alert', 'Are you sure you want to delete this alert?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/alerts/${id}`)
            loadData()
          } catch (error) {
            Alert.alert(
              'Error',
              error.response?.data?.message || 'Could not delete alert.'
            )
          }
        },
      },
    ])
  }

  const renderAlert = ({ item }) => (
    <View style={styles.alertCard}>
      <View style={styles.alertTop}>
        <Text style={styles.pair}>
          {item.from} → {item.to}
        </Text>
        <Text style={item.isActive ? styles.active : styles.inactive}>
          {item.isActive ? 'Active' : 'Inactive'}
        </Text>
      </View>

      <Text style={styles.target}>
        Target: {Number(item.targetRate).toLocaleString()}
      </Text>

      <Text style={styles.condition}>
        Notify when rate goes {item.condition}
      </Text>

      {item.isTriggered && (
        <Text style={styles.triggered}>This alert has been triggered</Text>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => toggleAlert(item)}
        >
          <Text style={styles.buttonText}>
            {item.isActive ? 'Deactivate' : 'Activate'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteAlert(item._id)}
        >
          <Text style={styles.buttonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  )

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← Back to Dashboard</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Rate Alerts</Text>
      <Text style={styles.subtitle}>
        Get notified when a currency reaches your target rate.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>From Currency</Text>
        <Picker selectedValue={from} onValueChange={setFrom}>
          {currencies.map((code) => (
            <Picker.Item key={code} label={code} value={code} />
          ))}
        </Picker>

        <Text style={styles.label}>To Currency</Text>
        <Picker selectedValue={to} onValueChange={setTo}>
          {currencies.map((code) => (
            <Picker.Item key={code} label={code} value={code} />
          ))}
        </Picker>

        <Text style={styles.label}>Target Rate</Text>
        <TextInput
          style={styles.input}
          value={targetRate}
          onChangeText={setTargetRate}
          placeholder="Enter target rate"
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Condition</Text>
        <View style={styles.conditionRow}>
          {['above', 'below'].map((value) => (
            <TouchableOpacity
              key={value}
              style={[
                styles.conditionButton,
                condition === value && styles.selectedCondition,
              ]}
              onPress={() => setCondition(value)}
            >
              <Text
                style={[
                  styles.conditionButtonText,
                  condition === value && styles.selectedConditionText,
                ]}
              >
                {value.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.createButton}
          onPress={createAlert}
          disabled={saving}
        >
          <Text style={styles.createButtonText}>
            {saving ? 'Creating...' : '+ Create Alert'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Your Alerts ({alerts.length})</Text>

      <FlatList
        data={alerts}
        keyExtractor={(item) => item._id}
        renderItem={renderAlert}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true)
              loadData()
            }}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No rate alerts created yet.</Text>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb', padding: 18 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  back: { color: '#2563eb', fontSize: 15, marginBottom: 18 },
  title: { fontSize: 27, fontWeight: 'bold', color: '#172033' },
  subtitle: { color: '#64748b', marginTop: 5, marginBottom: 18 },
  form: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 22,
  },
  label: { fontWeight: '600', color: '#334155', marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#dbe2ea',
    borderRadius: 8,
    padding: 12,
    marginTop: 7,
    color: '#172033',
  },
  conditionRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  conditionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
  },
  selectedCondition: { backgroundColor: '#2563eb' },
  conditionButtonText: { color: '#334155', fontWeight: '600' },
  selectedConditionText: { color: '#fff' },
  createButton: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 18,
  },
  createButtonText: { color: '#fff', fontWeight: 'bold' },
  sectionTitle: { fontSize: 19, fontWeight: 'bold', marginBottom: 12 },
  list: { paddingBottom: 30 },
  alertCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  alertTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pair: { fontSize: 18, fontWeight: 'bold', color: '#172033' },
  active: { color: '#15803d', fontWeight: 'bold' },
  inactive: { color: '#64748b', fontWeight: 'bold' },
  target: { fontSize: 16, marginTop: 12, color: '#172033' },
  condition: { color: '#64748b', marginTop: 5 },
  triggered: { color: '#b45309', marginTop: 8 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 15 },
  toggleButton: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 7,
    flex: 1,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
    padding: 10,
    borderRadius: 7,
    flex: 1,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  empty: { color: '#64748b', textAlign: 'center', padding: 25 },
})
