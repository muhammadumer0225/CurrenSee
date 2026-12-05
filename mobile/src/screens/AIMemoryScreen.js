
import React, { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Switch,
} from 'react-native'
import api from '../services/api'

export default function AIMemoryScreen({ navigation }) {
  const [memories, setMemories] = useState([])
  const [enabled, setEnabled] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState(null)

  const loadMemories = useCallback(async () => {
    try {
      const response = await api.get('/ai/memory')
      const data = response.data.data

      setMemories(data.memories || [])
      setEnabled(data.enabled)
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Unable to load AI memories.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMemories()
  }, [loadMemories])

  const saveMemory = async () => {
    const value = content.trim()

    if (!value || value.length > 1000) {
      Alert.alert('Invalid memory', 'Enter 1 to 1000 characters.')
      return
    }

    try {
      setSaving(true)

      if (editingId) {
        await api.patch(`/ai/memory/${editingId}`, {
          content: value,
        })
      } else {
        await api.post('/ai/memory', {
          content: value,
        })
      }

      setContent('')
      setEditingId(null)
      await loadMemories()
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Unable to save memory.'
      )
    } finally {
      setSaving(false)
    }
  }

  const editMemory = (memory) => {
    setEditingId(memory._id)
    setContent(memory.content)
  }

  const deleteMemory = (id) => {
    Alert.alert('Delete Memory', 'Delete this saved memory?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/ai/memory/${id}`)
            await loadMemories()
          } catch (error) {
            Alert.alert(
              'Error',
              error.response?.data?.message || 'Unable to delete memory.'
            )
          }
        },
      },
    ])
  }

  const clearAll = () => {
    if (memories.length === 0) return

    Alert.alert('Clear All Memories', 'Delete all saved memories?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete('/ai/memory/all')
            setContent('')
            setEditingId(null)
            await loadMemories()
          } catch (error) {
            Alert.alert(
              'Error',
              error.response?.data?.message || 'Unable to clear memories.'
            )
          }
        },
      },
    ])
  }

  const toggleMemory = async (value) => {
    try {
      setEnabled(value)
      const response = await api.patch('/ai/memory/status', {
        enabled: value,
      })
      setEnabled(response.data.data.enabled)
    } catch (error) {
      setEnabled(!value)
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Unable to update memory settings.'
      )
    }
  }

  const renderMemory = ({ item }) => (
    <View style={styles.memoryCard}>
      <Text style={styles.memoryContent}>{item.content}</Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => editMemory(item)}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteMemory(item._id)}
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
        <Text style={styles.back}>← Back to AI Assistant</Text>
      </TouchableOpacity>

      <Text style={styles.title}>AI Memory</Text>
      <Text style={styles.subtitle}>
        Manage information saved for your AI conversations.
      </Text>

      <View style={styles.settingCard}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>AI Memory</Text>
          <Text style={styles.settingDescription}>
            {enabled ? 'Memory is enabled' : 'Memory is disabled'}
          </Text>
        </View>

        <Switch
          value={enabled}
          onValueChange={toggleMemory}
          trackColor={{ false: '#cbd5e1', true: '#93c5fd' }}
          thumbColor={enabled ? '#2563eb' : '#f1f5f9'}
        />
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>
          {editingId ? 'Edit Memory' : 'Add New Memory'}
        </Text>

        <TextInput
          style={styles.input}
          value={content}
          onChangeText={setContent}
          placeholder="Example: I prefer explanations in Roman Urdu."
          multiline
          maxLength={1000}
          editable={enabled && !saving}
        />

        <Text style={styles.counter}>{content.length}/1000</Text>

        <View style={styles.formActions}>
          <TouchableOpacity
            style={[
              styles.saveButton,
              (!enabled || saving) && styles.disabled,
            ]}
            onPress={saveMemory}
            disabled={!enabled || saving}
          >
            <Text style={styles.buttonText}>
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Memory'
                  : 'Save Memory'}
            </Text>
          </TouchableOpacity>

          {editingId && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setEditingId(null)
                setContent('')
              }}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Saved Memories ({memories.length})
        </Text>

        {memories.length > 0 && (
          <TouchableOpacity onPress={clearAll}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={memories}
        keyExtractor={(item) => item._id}
        renderItem={renderMemory}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No saved memories yet.</Text>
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
  settingCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: { flex: 1 },
  settingTitle: { fontSize: 16, fontWeight: 'bold', color: '#172033' },
  settingDescription: { color: '#64748b', marginTop: 4 },
  form: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginTop: 15,
  },
  label: { fontSize: 16, fontWeight: 'bold', color: '#172033' },
  input: {
    borderWidth: 1,
    borderColor: '#dbe2ea',
    borderRadius: 9,
    padding: 12,
    marginTop: 12,
    minHeight: 85,
    textAlignVertical: 'top',
    color: '#172033',
  },
  counter: { color: '#94a3b8', textAlign: 'right', marginTop: 5 },
  formActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  saveButton: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  disabled: { opacity: 0.5 },
  cancelButton: {
    backgroundColor: '#e2e8f0',
    padding: 12,
    borderRadius: 8,
  },
  cancelText: { color: '#334155', fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 19, fontWeight: 'bold', color: '#172033' },
  clearText: { color: '#dc2626', fontWeight: '600' },
  list: { paddingBottom: 30 },
  memoryCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  memoryContent: { color: '#334155', fontSize: 15, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 13 },
  editButton: {
    backgroundColor: '#2563eb',
    padding: 9,
    borderRadius: 7,
    flex: 1,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
    padding: 9,
    borderRadius: 7,
    flex: 1,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#64748b', padding: 25 },
})
