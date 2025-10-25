import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { ChatConversation } from '@/types'
import { api } from '@/services/api'

interface ChatContextType {
  conversations: ChatConversation[]
  currentConversation: ChatConversation | null
  isLoading: boolean
  error: string | null
  loadConversations: () => Promise<void>
  setCurrentConversation: (conversation: ChatConversation | null) => void
  addConversation: (conversation: ChatConversation) => void
  updateConversation: (conversationId: string, updates: Partial<ChatConversation>) => void
  refreshConversations: () => Promise<void>
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

interface ChatProviderProps {
  children: ReactNode
}

export function ChatProvider({ children }: ChatProviderProps) {
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<ChatConversation | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadConversations = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      console.log('💬 Loading conversations from API...')
      const response = await api.chat.getAdminConversations()
      console.log('📡 API response:', response)
      
      // التحقق من هيكل الاستجابة
      let conversationsData: ChatConversation[] = []
      if (Array.isArray(response)) {
        conversationsData = response
      } else if (response.success && response.data) {
        conversationsData = response.data
      } else if (response.data) {
        conversationsData = response.data
      }
      
      console.log('✅ Processed conversations:', conversationsData)
      setConversations(conversationsData)
    } catch (error) {
      console.error('❌ Error loading conversations:', error)
      setError('فشل في جلب المحادثات')
    } finally {
      setIsLoading(false)
    }
  }

  const addConversation = (conversation: ChatConversation) => {
    console.log('➕ Adding new conversation to context:', conversation.id)
    setConversations(prev => {
      // تجنب التكرار
      const exists = prev.find(conv => conv.id === conversation.id)
      if (exists) {
        console.log('⚠️ Conversation already exists, updating instead')
        return prev.map(conv => conv.id === conversation.id ? conversation : conv)
      }
      return [conversation, ...prev]
    })
  }

  const updateConversation = (conversationId: string, updates: Partial<ChatConversation>) => {
    console.log('🔄 Updating conversation:', conversationId)
    setConversations(prev => 
      prev.map(conv => 
        conv.id === conversationId ? { ...conv, ...updates } : conv
      )
    )
    
    // تحديث المحادثة الحالية إذا كانت هي المحدثة
    if (currentConversation?.id === conversationId) {
      setCurrentConversation(prev => prev ? { ...prev, ...updates } : null)
    }
  }

  const refreshConversations = async () => {
    console.log('🔄 Refreshing conversations...')
    await loadConversations()
  }

  // تحميل المحادثات عند إنشاء الـ Context
  useEffect(() => {
    loadConversations()
  }, [])

  const value: ChatContextType = {
    conversations,
    currentConversation,
    isLoading,
    error,
    loadConversations,
    setCurrentConversation,
    addConversation,
    updateConversation,
    refreshConversations
  }

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}
