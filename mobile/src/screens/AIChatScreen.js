
import React, { useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native'
import api from '../services/api'


function TypingText({ content, style }) {
  const [displayText, setDisplayText] = useState('')

  useEffect(() => {
    setDisplayText('')

    let index = 0

    const timer = setInterval(() => {
      index = Math.min(index + 3, content.length)
      setDisplayText(content.slice(0, index))

      if (index >= content.length) {
        clearInterval(timer)
      }
    }, 18)

    return () => clearInterval(timer)
  }, [content])

  return <Text style={style}>{displayText}</Text>
}


export default function AIChatScreen({ navigation }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [usage, setUsage] = useState(null)
  const listRef = useRef(null)

  const loadUsage = async () => {
    try {
      const response = await api.get('/ai/usage')
      setUsage(response.data.usage)
    } catch (error) {
      console.log('AI usage error:', error.message)
    }
  }

  useEffect(() => {
    loadUsage()
  }, [])

  const sendMessage = async () => {
    const content = input.trim()

    if (!content || loading) return

    const updatedMessages = [
      ...messages,
      { role: 'user', content },
    ]

    if (updatedMessages.length > 10) {
      Alert.alert(
        'Conversation limit',
        'Please start a new conversation. Maximum 10 messages are allowed.'
      )
      return
    }

    setMessages(updatedMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await api.post('/ai/chat', {
        messages: updatedMessages,
      })

      const reply = response.data.data.reply

      setMessages((previous) => [
        ...previous,
        { role: 'assistant', content: reply },
      ])

      if (response.data.usage) {
        setUsage(response.data.usage)
      } else {
        loadUsage()
      }
    } catch (error) {
      setMessages((previous) => previous.slice(0, -1))

      Alert.alert(
        'AI Assistant',
        error.response?.data?.message ||
          'AI assistant is temporarily unavailable.'
      )

      loadUsage()
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    Alert.alert('New Chat', 'Start a new conversation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Start New',
        onPress: () => setMessages([]),
      },
    ])
  }

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.messageBubble,
        item.role === 'user' ? styles.userBubble : styles.aiBubble,
      ]}
    >
      <Text style={styles.sender}>
        {item.role === 'user' ? 'You' : 'CurrenSee AI'}
      </Text>

      {item.role === 'assistant' ? (
  <TypingText
    content={item.content}
    style={styles.messageText}
  />
) : (
  <Text style={styles.messageText}>{item.content}</Text>
)}
    </View>
  )

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>CurrenSee AI</Text>
            <Text style={styles.subtitle}>
              Your currency and finance assistant
            </Text>
          </View>

          <TouchableOpacity onPress={clearChat}>
            <Text style={styles.newChat}>New Chat</Text>
          </TouchableOpacity>
        </View>

        {usage && (
          <Text style={styles.usage}>
            {usage.remaining ?? usage.remainingRequests ?? '—'} requests
            remaining today
          </Text>
        )}

        <TouchableOpacity
          onPress={() => navigation.navigate('AIMemory')}
          style={styles.memoryLink}
        >
          <Text style={styles.memoryLinkText}>Manage AI Memory →</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, index) => String(index)}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: true })
        }
        ListEmptyComponent={
          <View style={styles.welcome}>
            <Text style={styles.welcomeTitle}>How can I help you?</Text>
            <Text style={styles.welcomeText}>
              Ask about exchange rates, currencies, forex concepts and finance.
            </Text>
          </View>
        }
        ListFooterComponent={
          loading ? (
            <View style={styles.typing}>
              <ActivityIndicator color="#2563eb" />
              <Text style={styles.typingText}>CurrenSee AI is thinking...</Text>
            </View>
          ) : null
        }
      />

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Ask CurrenSee AI..."
          placeholderTextColor="#94a3b8"
          multiline
          maxLength={4000}
        />

        <TouchableOpacity
          style={[styles.sendButton, loading && styles.disabledButton]}
          onPress={sendMessage}
          disabled={loading || !input.trim()}
        >
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  header: {
    backgroundColor: '#fff',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  back: { color: '#2563eb', marginBottom: 15, fontSize: 15 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 23, fontWeight: 'bold', color: '#172033' },
  subtitle: { color: '#64748b', marginTop: 4 },
  newChat: { color: '#2563eb', fontWeight: '600' },
  usage: { color: '#64748b', fontSize: 12, marginTop: 12 },
  memoryLink: { marginTop: 12, alignSelf: 'flex-start' },
  memoryLinkText: { color: '#2563eb', fontWeight: '600' },
  messageList: { padding: 15, flexGrow: 1 },
  welcome: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 25 },
  welcomeTitle: { fontSize: 23, fontWeight: 'bold', color: '#172033' },
  welcomeText: {
    color: '#64748b',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
  messageBubble: {
    padding: 13,
    borderRadius: 12,
    marginBottom: 12,
    maxWidth: '90%',
  },
  userBubble: {
    backgroundColor: '#dbeafe',
    alignSelf: 'flex-end',
  },
  aiBubble: {
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  sender: { fontWeight: 'bold', color: '#2563eb', marginBottom: 6 },
  messageText: {
  color: '#172033',
  fontSize: 15,
  lineHeight: 25,
  letterSpacing: 0.2,
},
  typing: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 },
  typingText: { color: '#64748b' },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#e2e8f0',
    gap: 10,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    minHeight: 45,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#172033',
  },
  sendButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 17,
    paddingVertical: 14,
    borderRadius: 9,
  },
  disabledButton: { opacity: 0.5 },
  sendText: { color: '#fff', fontWeight: 'bold' },
})
