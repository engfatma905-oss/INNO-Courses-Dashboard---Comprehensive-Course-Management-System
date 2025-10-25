import React, { useState, useRef } from 'react'
import { Send, Paperclip, Smile } from 'lucide-react'
import { cn } from '@/utils/cn'

interface MessageInputProps {
  onSendMessage: (content: string) => void
  disabled?: boolean
  placeholder?: string
}

export function MessageInput({ onSendMessage, disabled = false, placeholder = 'اكتب رسالتك هنا...' }: MessageInputProps) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !disabled) {
      onSendMessage(message.trim())
      setMessage('')
      // إعادة تعيين ارتفاع النص
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)
    
    // تعديل ارتفاع النص تلقائياً
    const textarea = e.target
    textarea.style.height = 'auto'
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
  }

  return (
    <div className="border-t bg-white p-4">
      <form onSubmit={handleSubmit} className="flex items-end space-x-2 space-x-reverse">
        {/* أزرار الإرفاق والرموز التعبيرية */}
        <div className="flex space-x-1 space-x-reverse">
          {/* <button
            type="button"
            disabled={disabled}
            className={cn(
              'p-2 rounded-full transition-colors',
              disabled
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            )}
            title="إرفاق ملف"
          >
            <Paperclip size={20} />
          </button> */}
          
          {/* <button
            type="button"
            disabled={disabled}
            className={cn(
              'p-2 rounded-full transition-colors',
              disabled
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            )}
            title="رموز تعبيرية"
          >
            <Smile size={20} />
          </button> */}
        </div>

        {/* حقل النص */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleTextareaChange}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className={cn(
              'w-full px-4 py-3 pr-12 border border-gray-300 rounded-full resize-none',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
              'placeholder-gray-400',
              disabled && 'bg-gray-100 cursor-not-allowed'
            )}
            style={{ minHeight: '48px', maxHeight: '120px' }}
          />
        </div>

        {/* زر الإرسال */}
        <button
          type="submit"
          disabled={disabled || !message.trim()}
          className={cn(
            'p-3 rounded-full transition-colors',
            disabled || !message.trim()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          )}
          title="إرسال الرسالة"
        >
          <Send size={20} />
        </button>
      </form>
      
      {/* نص مساعد */}
      {/* <div className="text-xs text-gray-400 mt-2 text-center">
        اضغط Enter للإرسال، Shift+Enter لسطر جديد
      </div> */}
    </div>
  )
}
