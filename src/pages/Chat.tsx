import { useState, useEffect } from 'react'
import { ChatConversation, ChatMessage } from '@/types'
import { ConversationList } from '@/components/Chat/ConversationList'
import { ChatBox } from '@/components/Chat/ChatBox'
import PageHeader from '@/components/UI/PageHeader'
import { MessageCircle, Users } from 'lucide-react'
import { useChat } from '@/contexts/ChatContext'

function ChatPage() {
  const { 
    conversations, 
    currentConversation, 
    isLoading, 
    error, 
    setCurrentConversation,
    refreshConversations
  } = useChat()
  const [isConversationListOpen, setIsConversationListOpen] = useState(false)

  // تحديث المحادثة المختارة عند تحميل المحادثات أو تغيير URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const conversationId = urlParams.get('conversationId')
    
    console.log('URL conversationId:', conversationId)
    console.log('Available conversations:', conversations.length)
    
    if (conversationId && conversations.length > 0) {
      const conversation = conversations.find(conv => conv.id === conversationId)
      console.log('Found conversation:', conversation)
      
      if (conversation) {
        setCurrentConversation(conversation)
        console.log('Set current conversation:', conversation.id)
      } else {
        console.log('Conversation not found in list')
      }
    }
  }, [conversations, setCurrentConversation])


  const handleSelectConversation = (conversation: ChatConversation) => {
    setCurrentConversation(conversation)
    
    // إغلاق قائمة المحادثات في الشاشات الصغيرة
    setIsConversationListOpen(false)
    
    // تحديث URL بدون إعادة تحميل الصفحة
    const url = new URL(window.location.href)
    url.searchParams.set('conversationId', conversation.id)
    window.history.pushState({}, '', url.toString())
  }

  const handleMessageSent = (message: ChatMessage) => {
    console.log('Message sent:', message)
    // يمكن إضافة منطق إضافي هنا إذا لزم الأمر
  }


  // الحصول على معرف المستخدم الحالي (يمكن جلبها من السياق أو localStorage)
  const getCurrentUserId = () => {
    console.log('👤 Getting current user ID...')
    const user = localStorage.getItem('user')
    console.log('👤 User data from localStorage:', user)
    
    if (user) {
      try {
        const userData = JSON.parse(user)
        console.log('👤 Parsed user data:', userData)
        // استخدام معرف المستخدم الحقيقي من user.id
        const userId = userData.user?.id || 'admin-user'
        console.log('👤 Returning user ID:', userId)
        return userId
      } catch (error) {
        console.error('❌ Error parsing user data:', error)
        console.log('👤 Using fallback admin user ID')
        return 'admin-user'
      }
    }
    
    console.log('⚠️ No user data found, using fallback admin user ID')
    return 'admin-user'
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-6">
          <PageHeader 
            title="الشات" 
            subtitle="نظام المحادثات بين الطلاب والأدمن"
          />
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
            <button 
              onClick={refreshConversations}
              className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* رأس الصفحة المحسن */}
      
      <PageHeader title="الشات" subtitle="نظام المحادثات بين الطلاب والأدمن">
        <div className="flex items-center gap-4 mt-4 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <MessageCircle className="w-4 h-4" />
              <span>{conversations.length} محادثة</span>
            </div>
        </div>
      </PageHeader>

     
      {/* محتوى الشات المحسن */}
      <div className="flex flex-col lg:flex-row h-[calc(100vh-120px)] pt-6">

        {/* قائمة المحادثات - sidebar للشاشات الكبيرة */}
        <div className="hidden lg:block  bg-white border-l border-gray-200 h-full">
          <ConversationList
            conversations={conversations}
            currentConversation={currentConversation}
            onSelectConversation={handleSelectConversation}
            isLoading={isLoading}
          />
        </div>
        
        {/* زر فتح/إغلاق قائمة المحادثات - للشاشات الصغيرة فقط */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3">
          <button
            onClick={() => setIsConversationListOpen(!isConversationListOpen)}
            className="flex items-center justify-between w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md"
          >
            <div className="flex items-center space-x-2 space-x-reverse">
              <MessageCircle size={20} />
              <span className="font-medium">المحادثات ({conversations.length})</span>
            </div>
            <svg 
              className={`w-5 h-5 transition-transform duration-200 ${isConversationListOpen ? 'rotate-180' : ''}`}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* منطقة المحادثة - متجاوبة */}
        <div className="flex-1 min-h-[400px] lg:min-h-0 lg:mr-1 md:mr-0">
          <ChatBox
            conversation={currentConversation}
            currentUserId={getCurrentUserId()}
            onMessageSent={handleMessageSent}
          />
        </div>
      </div>


      {/* خلفية شفافة للشاشات الصغيرة عندما تكون القائمة مفتوحة - خارج المحتوى */}
      {isConversationListOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsConversationListOpen(false)}
        />
      )}

      {/* قائمة المحادثات - sidebar للشاشات الصغيرة - خارج المحتوى */}
      <div className={`lg:hidden ${isConversationListOpen ? 'block' : 'hidden'} fixed inset-y-0 right-0 z-50 bg-white w-80 shadow-xl`}>
        <ConversationList
          conversations={conversations}
          currentConversation={currentConversation}
          onSelectConversation={handleSelectConversation}
          isLoading={isLoading}
          onClose={() => setIsConversationListOpen(false)}
        />
      </div>
    </div>
  )
}

export default ChatPage
