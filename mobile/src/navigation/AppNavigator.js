
import React from 'react'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { useAuth } from '../context/AuthContext'

import LoginScreen from '../screens/LoginScreen'
import SignupScreen from '../screens/SignupScreen'
import HomeScreen from '../screens/HomeScreen'
import ConverterScreen from '../screens/ConverterScreen'
import HistoryScreen from '../screens/HistoryScreen'
import HistoricalRatesScreen from '../screens/HistoricalRatesScreen'
import RateAlertsScreen from '../screens/RateAlertsScreen'
import NotificationsScreen from '../screens/NotificationsScreen'
import AIChatScreen from '../screens/AIChatScreen'
import AIMemoryScreen from '../screens/AIMemoryScreen'
import ForecastScreen from '../screens/ForecastScreen'

const Stack = createNativeStackNavigator()

export default function AppNavigator() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    )
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Converter" component={ConverterScreen} />
            <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen
              name="HistoricalRates"
              component={HistoricalRatesScreen}
            />
            <Stack.Screen name="RateAlerts" component={RateAlertsScreen} />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
            />
            <Stack.Screen name="AIChat" component={AIChatScreen} />
            <Stack.Screen name="AIMemory" component={AIMemoryScreen} />
            <Stack.Screen name="Forecast" component={ForecastScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
