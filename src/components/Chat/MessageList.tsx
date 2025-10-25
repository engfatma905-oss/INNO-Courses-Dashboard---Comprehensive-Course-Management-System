import React, { useEffect, useRef } from 'react'
import { ChatMessage } from '@/types'
import { cn } from '@/utils/cn'

interface MessageListProps {
  messages: ChatMessage[]
  currentUserId: string
  isLoading?: boolean
}

export function MessageList({ messages, currentUserId, isLoading }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // التمرير التلقائي للأسفل عند إضافة رسائل جديدة
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-500">جاري تحميل الرسائل...</p>
        </div>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">💬</div>
          <p className="text-gray-500">لا توجد رسائل بعد</p>
          <p className="text-gray-400 text-sm">ابدأ المحادثة بإرسال رسالة</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => {
        const isOwnMessage = message.senderId === currentUserId
        const isAdmin = message.senderRole === 'admin'
        
        return (
          <div
            key={message.id}
            className={cn(
              'flex',
              isOwnMessage ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                'max-w-xs lg:max-w-md px-4 py-2 rounded-lg',
                isOwnMessage
                  ? 'bg-blue-600 text-white'
                  : isAdmin
                  ? 'bg-gray-100 text-gray-900'
                  : 'bg-gray-200 text-gray-900'
              )}
            >
              {/* اسم المرسل */}
              {!isOwnMessage && (
                <div className="text-xs font-medium mb-1 opacity-75">
                  {message.senderName}
                </div>
              )}
              
              {/* محتوى الرسالة */}
              <div className="text-sm break-words">
                {message.content}
              </div>
              
              {/* وقت الرسالة */}
              <div className={cn(
                'text-xs mt-1',
                isOwnMessage ? 'text-blue-100' : 'text-gray-500'
              )}>
                {new Date(message.timestamp).toLocaleTimeString('ar-SA', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
              
              {/* حالة القراءة */}
              {isOwnMessage && (
                <div className="text-xs mt-1 text-blue-100">
                  {message.isRead ? '✓✓' : '✓'}
                </div>
              )}
            </div>
          </div>
        )
      })}
      
      {/* مرجع للتمرير التلقائي */}
      <div ref={messagesEndRef} />
    </div>
  )
}
