import React, { useState, useEffect } from 'react'
import { ChatConversation } from '@/types'
import { api } from '@/services/api'
import { cn } from '@/utils/cn'
import { MessageCircle, Clock, User } from 'lucide-react'

interface ConversationListProps {
  conversations: ChatConversation[]
  currentConversation: ChatConversation | null
  onSelectConversation: (conversation: ChatConversation) => void
  isLoading?: boolean
  onClose?: () => void // إضافة دالة الإغلاق للشاشات الصغيرة
}

export function ConversationList({ 
  conversations, 
  currentConversation, 
  onSelectConversation, 
  isLoading = false,
  onClose
}: ConversationListProps) {
  const [searchTerm, setSearchTerm] = useState('')

  // فلترة المحادثات حسب البحث
  const filteredConversations = conversations.filter(conversation =>
    conversation.student.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatLastMessageTime = (date: Date | undefined) => {
    if (!date) return ''
    
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    
    if (diffInHours < 1) {
      return 'الآن'
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)} ساعة`
    } else {
      return date.toLocaleDateString('ar-SA')
    }
  }

  if (isLoading) {
    return (
      <div className="w-full lg:w-80 xl:w-96 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="flex-1 p-4 space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3 space-x-reverse">
              <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full lg:w-80 xl:w-96 bg-white border-r border-gray-200 flex flex-col rounded-lg">
      {/* رأس القائمة المحسن */}
      <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">المحادثات</h2>
          {/* زر الإغلاق للشاشات الصغيرة فقط */}
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        
        {/* شريط البحث المحسن */}
        <div className="relative">
          <input
            type="text"
            placeholder="البحث في المحادثات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
          />
          <div className="absolute left-3 top-2.5 text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* قائمة المحادثات */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="p-4 text-center">
            <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">
              {searchTerm ? 'لا توجد محادثات تطابق البحث' : 'لا توجد محادثات بعد'}
            </p>
          </div>
        ) : (
          <div className="p-2">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => onSelectConversation(conversation)}
                className={cn(
                  'p-4 rounded-xl cursor-pointer transition-all duration-200 mb-2 mx-2 shadow-sm',
                  currentConversation?.id === conversation.id
                    ? 'bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 shadow-md'
                    : 'hover:bg-gray-50 hover:shadow-md border border-transparent'
                )}
              >
                <div className="flex items-center space-x-3 space-x-reverse">
                  {/* صورة المستخدم المحسنة */}
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-lg">
                    {conversation.student.name.charAt(0)}
                  </div>

                  {/* معلومات المحادثة المحسنة */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 truncate text-base">
                        {conversation.student.name}
                      </h3>
                      {/* <div className="flex items-center space-x-1 space-x-reverse text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        <Clock size={12} />
                        <span>{formatLastMessageTime(conversation.lastMessageTime)}</span>
                      </div> */}
                    </div>

                    {/* آخر رسالة محسنة */}
                    {/* <p className="text-sm text-gray-600 truncate mb-2 leading-relaxed">
                      {conversation.lastMessage || 'لا توجد رسائل بعد'}
                    </p> */}

                    {/* معلومات إضافية */}
                    {/* <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1 space-x-reverse text-xs text-gray-500">
                        <User size={12} />
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full">
                          {conversation.isActive ? 'نشط' : 'غير متصل'}
                        </span>
                      </div>
                      
                      {conversation.unreadCount && conversation.unreadCount > 0 && (
                        <div className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[24px] text-center font-bold shadow-sm">
                          {conversation.unreadCount}
                        </div>
                      )}
                    </div> */}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
