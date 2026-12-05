
import React, { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import { StatusBar } from 'expo-status-bar'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth()

  const [rates, setRates] = useState({})
  const [base, setBase] = useState('USD')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadRates = useCallback(async () => {
    try {
      setError('')
      const response = await api.get('/currency/rates')
      const data = response.data.data

      setRates(data.rates || {})
      setBase(data.base || 'USD')
    } catch (err) {
      setError('Unable to load exchange rates. Please try again.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadRates()
  }, [loadRates])

  const onRefresh = () => {
    setRefreshing(true)
    loadRates()
  }

  const popularCurrencies = ['PKR', 'EUR', 'GBP', 'AED', 'SAR', 'INR']

  const displayName = user?.name || user?.fullName || 'User'

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#2563eb"
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>CurrenSee</Text>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.name}>{displayName} 👋</Text>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={logout}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Dashboard</Text>
          <Text style={styles.subtitle}>
            Your currency overview at a glance
          </Text>

          <View style={styles.heroCard}>
            <Text style={styles.heroLabel}>BASE CURRENCY</Text>
            <Text style={styles.heroCurrency}>{base}</Text>
            <Text style={styles.heroDescription}>
              Live exchange rates powered by CurrenSee
            </Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Live Exchange Rates</Text>
            <TouchableOpacity onPress={onRefresh}>
              <Text style={styles.refreshText}>↻ Refresh</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#2563eb"
              style={styles.loader}
            />
          ) : error ? (
            <TouchableOpacity onPress={loadRates} style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
              <Text style={styles.retryText}>Tap to retry</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.ratesCard}>
              {popularCurrencies.map((currency) => (
                <View key={currency} style={styles.rateRow}>
                  <View>
                    <Text style={styles.currencyCode}>{currency}</Text>
                    <Text style={styles.currencyDescription}>
                      1 {base} =
                    </Text>
                  </View>
                  <Text style={styles.rateValue}>
                    {rates[currency]
                      ? Number(rates[currency]).toFixed(4)
                      : 'N/A'}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <Text style={[styles.sectionTitle, styles.quickTitle]}>
            Quick Access
          </Text>

         <TouchableOpacity
  style={styles.quickCard}
  onPress={() => navigation.navigate('Converter')}
>
  <Text style={styles.quickIcon}>💱</Text>
  <View style={styles.quickInfo}>
    <Text style={styles.quickName}>Currency Converter</Text>
    <Text style={styles.quickDescription}>
      Convert between different currencies
    </Text>
  </View>
  <Text style={styles.comingSoon}>Open</Text>
</TouchableOpacity>

<TouchableOpacity
  style={styles.quickCard}
  onPress={() => navigation.navigate('History')}
>
  <Text style={styles.quickIcon}>📊</Text>
  <View style={styles.quickInfo}>
    <Text style={styles.quickName}>Conversion History</Text>
    <Text style={styles.quickDescription}>
      View your previous conversions
    </Text>
  </View>
  <Text style={styles.comingSoon}>Open</Text>
</TouchableOpacity>

<TouchableOpacity
  style={styles.quickCard}
  onPress={() => navigation.navigate('HistoricalRates')}
>
  <Text style={styles.quickIcon}>📈</Text>
  <View style={styles.quickInfo}>
    <Text style={styles.quickName}>Historical Rates</Text>
    <Text style={styles.quickDescription}>
      Explore previous exchange rates
    </Text>
  </View>
  <Text style={styles.comingSoon}>Open</Text>
</TouchableOpacity>

<TouchableOpacity
  style={styles.quickCard}
  onPress={() => navigation.navigate('RateAlerts')}
>
  <Text style={styles.quickIcon}>🔔</Text>
  <View style={styles.quickInfo}>
    <Text style={styles.quickName}>Rate Alerts</Text>
    <Text style={styles.quickDescription}>
      Manage your currency rate alerts
    </Text>
  </View>
  <Text style={styles.comingSoon}>Open</Text>
</TouchableOpacity>

<TouchableOpacity
  style={styles.quickCard}
  onPress={() => navigation.navigate('Notifications')}
>
  <Text style={styles.quickIcon}>📩</Text>
  <View style={styles.quickInfo}>
    <Text style={styles.quickName}>Notifications</Text>
    <Text style={styles.quickDescription}>
      View your latest notifications
    </Text>
  </View>
  <Text style={styles.comingSoon}>Open</Text>
</TouchableOpacity>
         <TouchableOpacity
  style={styles.quickCard}
  onPress={() => navigation.navigate('AIChat')}
>
  <Text style={styles.quickIcon}>🤖</Text>
  <View style={styles.quickInfo}>
    <Text style={styles.quickName}>AI Assistant</Text>
    <Text style={styles.quickDescription}>
      Get help with currencies and finance
    </Text>
  </View>
  <Text style={styles.comingSoon}>Open</Text>
</TouchableOpacity>

          <TouchableOpacity
  style={styles.quickCard}
  onPress={() => navigation.navigate('Forecast')}
>
  <Text style={styles.quickIcon}>🔮</Text>
  <View style={styles.quickInfo}>
    <Text style={styles.quickName}>Currency Forecast</Text>
    <Text style={styles.quickDescription}>
      Explore AI-powered rate predictions
    </Text>
  </View>
  <Text style={styles.comingSoon}>Open</Text>
</TouchableOpacity>

          <Text style={styles.footer}>CurrenSee • Smart Currency Insights</Text>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  header: {
    backgroundColor: '#172554',
    paddingTop: 55,
    paddingHorizontal: 22,
    paddingBottom: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    color: '#93c5fd',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 15,
  },
  greeting: {
    color: '#bfdbfe',
    fontSize: 14,
  },
  name: {
    color: '#ffffff',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
  },
  logoutText: {
    color: '#172554',
    fontWeight: '700',
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    color: '#172033',
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    color: '#64748b',
    marginTop: 5,
    marginBottom: 18,
  },
  heroCard: {
    backgroundColor: '#2563eb',
    padding: 22,
    borderRadius: 18,
    marginBottom: 26,
  },
  heroLabel: {
    color: '#dbeafe',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroCurrency: {
    color: '#ffffff',
    fontSize: 34,
    fontWeight: 'bold',
    marginTop: 8,
  },
  heroDescription: {
    color: '#dbeafe',
    fontSize: 13,
    marginTop: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  refreshText: {
    color: '#2563eb',
    fontWeight: '700',
  },
  loader: {
    marginVertical: 30,
  },
  ratesCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    paddingHorizontal: 16,
    marginBottom: 25,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#edf0f5',
  },
  currencyCode: {
    color: '#172033',
    fontSize: 15,
    fontWeight: '800',
  },
  currencyDescription: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 3,
  },
  rateValue: {
    color: '#2563eb',
    fontSize: 16,
    fontWeight: '800',
  },
  errorCard: {
    backgroundColor: '#fee2e2',
    padding: 18,
    borderRadius: 12,
    marginBottom: 25,
  },
  errorText: {
    color: '#991b1b',
  },
  retryText: {
    color: '#2563eb',
    fontWeight: 'bold',
    marginTop: 8,
  },
  quickTitle: {
    marginBottom: 13,
  },
  quickCard: {
    backgroundColor: '#ffffff',
    borderRadius: 13,
    padding: 16,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickIcon: {
    fontSize: 27,
    marginRight: 14,
  },
  quickInfo: {
    flex: 1,
  },
  quickName: {
    color: '#172033',
    fontSize: 14,
    fontWeight: '800',
  },
  quickDescription: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 4,
  },
  comingSoon: {
    color: '#2563eb',
    fontSize: 11,
    fontWeight: 'bold',
  },
  footer: {
    color: '#94a3b8',
    textAlign: 'center',
    fontSize: 12,
    marginVertical: 22,
  },
})
