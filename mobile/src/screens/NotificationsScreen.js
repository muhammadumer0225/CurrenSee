
import React, { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native'
import api from '../services/api'

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [markingAll, setMarkingAll] = useState(false)

  const loadNotifications = useCallback(async () => {
    try {
      const response = await api.get('/notifications', {
        params: { page: 1, limit: 50 },
      })

      setNotifications(response.data.data || [])
      setUnreadCount(response.data.pagination?.unreadCount || 0)
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Unable to load notifications.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`)
      loadNotifications()
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Could not update notification.'
      )
    }
  }

  const markAllAsRead = async () => {
    try {
      setMarkingAll(true)
      await api.patch('/notifications/read-all')
      await loadNotifications()
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Could not update notifications.'
      )
    } finally {
      setMarkingAll(false)
    }
  }

  const renderNotification = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, !item.isRead && styles.unreadCard]}
      onPress={() => !item.isRead && markAsRead(item._id)}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.notificationTitle}>
          {item.title || 'Notification'}
        </Text>
        {!item.isRead && <View style={styles.unreadDot} />}
      </View>

      <Text style={styles.message}>
        {item.message || item.body || 'You have a new notification.'}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.date}>
          {item.createdAt
            ? new Date(item.createdAt).toLocaleString()
            : ''}
        </Text>

        <Text style={item.isRead ? styles.readLabel : styles.unreadLabel}>
          {item.isRead ? 'Read' : 'Tap to mark read'}
        </Text>
      </View>
    </TouchableOpacity>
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

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtitle}>
            {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
          </Text>
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity
            style={styles.markAllButton}
            onPress={markAllAsRead}
            disabled={markingAll}
          >
            <Text style={styles.markAllText}>
              {markingAll ? 'Please wait...' : 'Mark all read'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item._id}
        renderItem={renderNotification}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true)
              loadNotifications()
            }}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No notifications available.</Text>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb', padding: 18 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  back: { color: '#2563eb', fontSize: 15, marginBottom: 22 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  title: { fontSize: 27, fontWeight: 'bold', color: '#172033' },
  subtitle: { color: '#64748b', marginTop: 5 },
  markAllButton: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
  },
  markAllText: { color: '#fff', fontWeight: '600', fontSize: 12 },
  list: { paddingBottom: 30 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  unreadCard: { borderColor: '#93c5fd', backgroundColor: '#eff6ff' },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#172033',
    flex: 1,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#2563eb',
  },
  message: { color: '#475569', marginTop: 9, lineHeight: 21 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 13,
    flexWrap: 'wrap',
    gap: 5,
  },
  date: { color: '#94a3b8', fontSize: 11 },
  readLabel: { color: '#64748b', fontSize: 11 },
  unreadLabel: { color: '#2563eb', fontSize: 11, fontWeight: 'bold' },
  empty: { color: '#64748b', textAlign: 'center', padding: 30 },
})
