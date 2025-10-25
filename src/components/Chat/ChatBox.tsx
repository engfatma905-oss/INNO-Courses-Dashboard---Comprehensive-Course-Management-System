import { useEffect, useRef, useState } from 'react'
import { ChatConversation, ChatMessage } from '@/types'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
// import { api } from '@/services/api'
import { io, Socket } from 'socket.io-client'
 

interface ChatBoxProps {
  conversation: ChatConversation | null
  currentUserId: string
  onMessageSent?: (message: ChatMessage) => void
}

export function ChatBox({ conversation, currentUserId, onMessageSent }: ChatBoxProps) {
  console.log('🎯 ChatBox initialized with:', {
    conversationId: conversation?.id,
    currentUserId,
    hasOnMessageSent: !!onMessageSent
  })
  
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const socketRef = useRef<Socket | null>(null)
  const prevConversationIdRef = useRef<string | null>(null)

  // تتبع تغييرات isSending
  useEffect(() => {
    console.log('🔄 isSending state changed:', isSending)
    
    // إصلاح مؤقت: إعادة تعيين isSending إذا كان عالقاً
    if (isSending) {
      console.log('⚠️ isSending is true, setting timeout to reset it')
      const timeout = setTimeout(() => {
        console.log('⏰ Emergency timeout - forcing isSending to false')
        setIsSending(false)
      }, 3000) // 3 ثواني بدلاً من 10
      
      return () => clearTimeout(timeout)
    }
  }, [isSending])

  // جلب الرسائل عند تغيير المحادثة
  // useEffect(() => {
  //   if (conversation?.id) {
  //     loadMessages()
  //   } else {
  //     setMessages([])
  //   }
  // }, [conversation?.id])

  // تهيئة الاتصال بالسيرفر وتلقي الرسائل الجديدة
  useEffect(() => {
    const token = localStorage.getItem('token') || ''
    const socket = io('https://courses.api.inno-code.com', {
      path: '/socket.io',
      transports: ['websocket'],
      auth: { token }
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('✅ Socket connected successfully:', socket.id)
      console.log('🔗 Socket connection details:', {
        id: socket.id,
        connected: socket.connected,
        transport: socket.io.engine.transport.name
      })
      
      // الانضمام للغرفة الحالية إن وجدت
      if (conversation?.id) {
        console.log('🚪 Joining conversation room:', conversation.id)
        socket.emit('joinConversation', conversation.id)
        prevConversationIdRef.current = conversation.id
        console.log('✅ Joined conversation room successfully')
      }
    })

    socket.on('connect_error', (err) => {
      console.error('❌ socket error', err.message)
    })

    socket.on('receiveMessage', (msg: any) => {
      console.log('📨 Received message event:', msg)
      console.log('🔍 Checking if message belongs to current conversation:', {
        messageConversationId: msg.conversationId,
        currentConversationId: conversation?.id,
        isMatch: msg.conversationId === conversation?.id
      })
      
      // أضف الرسالة إذا كانت تخص نفس المحادثة المفتوحة
      if (msg.conversationId === conversation?.id) {
        console.log('✅ Message matches current conversation, checking for duplicates')
        
        const chatMessage: ChatMessage = {
          id: msg.id,
          conversationId: msg.conversationId,
          senderId: msg.senderId,
          content: msg.content,
          timestamp: new Date(msg.createdAt),
          isRead: false,
          senderName: msg.sender?.name || 'Unknown',
          senderRole: msg.sender?.role || 'user',
          messageType: 'text'
        }
        
        console.log('📝 Converted to ChatMessage:', chatMessage)
        
        // تجنب التكرار - تحقق من وجود الرسالة بالفعل أو استبدال الرسالة المؤقتة
        setMessages(prev => {
          // البحث عن رسالة مؤقتة بنفس المحتوى والمرسل
          const tempMessageIndex = prev.findIndex(m => 
            m.id.startsWith('temp-') && 
            m.content === msg.content && 
            m.senderId === msg.senderId
          )
          
          if (tempMessageIndex !== -1) {
            console.log('🔄 Replacing temporary message with real message from server')
            const newMessages = [...prev]
            newMessages[tempMessageIndex] = chatMessage
            return newMessages
          }
          
          // التحقق من وجود الرسالة بالفعل
          const messageExists = prev.some(m => m.id === msg.id)
          if (messageExists) {
            console.log('⚠️ Message already exists, skipping duplicate')
            return prev
          }
          
          console.log('✅ Adding new message from server')
          return [...prev, chatMessage]
        })
        
        onMessageSent?.(chatMessage)
        console.log('✅ Message processed successfully')
      } else {
        console.log('❌ Message does not match current conversation, ignoring')
      }
    })

    // استقبال سجل الرسائل من الخادم (يتوافق مع الخادم: conversationHistory)
    socket.on('conversationHistory', (messages: any[]) => {
      console.log('📚 Received conversation history event:', messages)
      console.log('📊 Number of messages in history:', messages.length)

      const chatMessages: ChatMessage[] = messages.map(msg => ({
        id: msg.id,
        conversationId: msg.conversationId,
        senderId: msg.senderId,
        content: msg.content,
        timestamp: new Date(msg.createdAt),
        isRead: false,
        senderName: msg.sender?.name || 'Unknown',
        senderRole: msg.sender?.role || 'user',
        messageType: 'text'
      }))

      console.log('📝 Converted message history to ChatMessages:', chatMessages)
      setMessages(chatMessages)
      console.log('✅ Conversation history loaded successfully')
    })

    return () => {
      try {
        if (prevConversationIdRef.current) {
          socket.emit('leaveConversation', prevConversationIdRef.current)
        }
        socket.off('receiveMessage')
        socket.off('conversationHistory')
        socket.disconnect()
      } catch (_) {}
      socketRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // الانضمام/المغادرة عند تبديل المحادثة
  useEffect(() => {
    console.log('🔄 Conversation changed effect triggered:', {
      conversationId: conversation?.id,
      prevConversationId: prevConversationIdRef.current
    })
    
    const socket = socketRef.current
    if (!socket) {
      console.log('❌ No socket available for conversation change')
      return
    }
    
    if (!conversation?.id) {
      console.log('❌ No conversation ID, skipping room operations')
      return
    }

    const prevId = prevConversationIdRef.current
    if (prevId && prevId !== conversation.id) {
      console.log('🚪 Leaving previous conversation room:', prevId)
      socket.emit('leaveConversation', prevId)
      console.log('✅ Left previous conversation room')
    }
    
    console.log('🚪 Joining new conversation room:', conversation.id)
    socket.emit('joinConversation', conversation.id)
    prevConversationIdRef.current = conversation.id
    console.log('✅ Joined new conversation room successfully')
  }, [conversation?.id])

  const loadMessages = async () => {
    console.log('📚 Starting to load messages for conversation:', conversation?.id)
    
    if (!conversation?.id) {
      console.log('❌ No conversation ID, skipping load')
      return
    }

    console.log('⏳ Setting loading state to true')
    setIsLoading(true)
    
    try {
      // طلب سجل الرسائل عبر Socket.IO
      const socket = socketRef.current
      
      console.log('🔌 Socket status for message loading:', {
        exists: !!socket,
        connected: socket?.connected,
        socketId: socket?.id
      })
      
      if (socket?.connected) {
        console.log('📚 Requesting message history via Socket.IO')
        console.log('📋 Request data:', { chatId: conversation.id })
        socket.emit('getMessageHistory', { chatId: conversation.id })
        console.log('✅ Message history request sent')
      } else {
        console.log('📝 Socket not connected, starting with empty messages')
        setMessages([])
      }
    } catch (error) {
      console.error('❌ Error in loadMessages:', error)
      setMessages([])
    } finally {
      console.log('⏳ Setting loading state to false')
      setIsLoading(false)
    }
  }

  // تحميل سجل الرسائل عند تغيير المحادثة
  useEffect(() => {
    if (conversation?.id) loadMessages()
    else setMessages([])
  }, [conversation?.id])


  const handleSendMessage = async (content: string) => {
    console.log('🚀 Starting to send message:', content)
    console.log('📊 Current state:', {
      conversationId: conversation?.id,
      isSending,
      contentLength: content.length
    })
    
    if (!conversation?.id || isSending) {
      console.log('❌ Cannot send message:', {
        hasConversation: !!conversation?.id,
        isSending,
        reason: !conversation?.id ? 'No conversation' : 'Already sending'
      })
      return
    }

    console.log('✅ Preconditions met, proceeding with send')
    setIsSending(true)
    console.log('⏳ Set isSending to true')

    // إضافة الرسالة فوراً (Optimistic Update)
    const optimisticMessage: ChatMessage = {
      id: `temp-${Date.now()}-${Math.random()}`,
      conversationId: conversation.id,
      senderId: currentUserId,
      content: content,
      timestamp: new Date(),
      isRead: false,
      senderName: 'You',
      senderRole: 'admin',
      messageType: 'text'
    }
    
    console.log('📝 Adding optimistic message immediately:', optimisticMessage)
    setMessages(prev => [...prev, optimisticMessage])
    onMessageSent?.(optimisticMessage)
    console.log('✅ Optimistic message added successfully')

    try {
      let sentViaSocket = false
      const socket = socketRef.current
      
      console.log('🔌 Socket status:', {
        exists: !!socket,
        connected: socket?.connected,
        socketId: socket?.id
      })
      
      if (socket?.connected) {
        console.log('📤 Attempting to send via Socket.IO')
        try {
          const messageData = {
            conversationId: conversation.id,
            senderId: currentUserId,
            content: content,
          }

          console.log('📋 Sending message data (socket):', messageData)
          socket.emit('sendMessage', messageData)
          // لا ننتظر ACK؛ سيتم إضافة الرسالة عند استقبال receiveMessage
          sentViaSocket = true
          console.log('✅ Socket.IO emit sent (no ACK expected)')
        } catch (e) {
          console.warn('⚠️ Socket send failed:', e)
        }
      } else {
        console.log('❌ Socket not connected, skipping Socket.IO')
      }

      if (!sentViaSocket) {
        console.log('⏩ Skipping REST fallback (endpoint not available). Keeping optimistic message.')
        // لا نحتاج لإنشاء رسالة محلية لأننا أضفناها بالفعل
      }
    } catch (error) {
      console.error('❌ Error in send message process:', error)
      // الرسالة موجودة بالفعل كـ optimistic message
    } finally {
      console.log('🏁 Send process completed, setting isSending to false')
      setIsSending(false)
      console.log('✅ isSending reset to false')
    }
  }

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center p-8">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <div className="text-white text-4xl">💬</div>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">اختر محادثة</h3>
          <p className="text-gray-600 text-lg">اختر محادثة من القائمة لبدء المحادثة</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
      {/* رأس المحادثة المحسن */}
      <div className="border-b bg-gradient-to-r from-gray-50 to-gray-100 px-4 rounded-lg sm:px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
              {conversation.student.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-lg">{conversation.student.name}</h3>
              {/* <p className="text-sm text-gray-600">
                <span className={`inline-block w-2 h-2 rounded-full mr-2 ${conversation.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                {conversation.isActive ? 'نشط الآن' : 'غير متصل'}
              </p> */}
            </div>
          </div>
          
          {conversation.unreadCount && conversation.unreadCount > 0 && (
            <div className="bg-red-500 text-white text-sm rounded-full px-3 py-1 font-bold shadow-sm">
              {conversation.unreadCount}
            </div>
          )}
        </div>
      </div>

      {/* قائمة الرسائل */}
      <MessageList 
        messages={messages}
        currentUserId={currentUserId}
        isLoading={isLoading}
      />

      {/* حقل إدخال الرسالة */}
      <MessageInput
        onSendMessage={handleSendMessage}
        disabled={isSending}
        placeholder={isSending ? 'جاري الإرسال...' : 'اكتب رسالتك هنا...'}
      />
      
      {/* Debug info - يمكن إزالته لاحقاً */}
      {/* {process.env.NODE_ENV === 'development' && (
        <div className="text-xs text-gray-400 px-4 pb-2">
          Debug: isSending = {isSending ? 'true' : 'false'} | Messages count = {messages.length} | CurrentUserId = {currentUserId}
        </div>
      )} */}
    </div>
  )
}
