import { useState, useEffect } from 'react'
import { Bell, X, CheckCircle, AlertCircle } from 'lucide-react'
import { 
  setupNotifications, 
  checkNotificationPermission
} from '@/services/notificationService'

interface NotificationPermissionModalProps {
  userId: string
  onClose: () => void
  onSuccess?: () => void
}

function NotificationPermissionModal({ 
  userId, 
  onClose, 
  onSuccess 
}: NotificationPermissionModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [permission, setPermission] = useState<'granted' | 'denied' | 'default'>('default')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const currentPermission = checkNotificationPermission()
    setPermission(currentPermission as 'granted' | 'denied' | 'default')
    
    if (currentPermission === 'granted') {
      onClose()
    }
  }, [onClose])

  const handleEnableNotifications = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      console.log('🚀 بدء تفعيل الإشعارات من النافذة...')
      
      const result = await setupNotifications(userId)
      
      if (result.success) {
        console.log('✅ تم تفعيل الإشعارات بنجاح')
        setPermission('granted')
        onSuccess?.()
        setTimeout(() => {
          onClose()
        }, 2000)
      } else {
        console.error('❌ فشل في تفعيل الإشعارات:', result.error)
        setError(result.error || 'فشل في تفعيل الإشعارات')
      }
    } catch (error) {
      console.error('❌ خطأ في تفعيل الإشعارات:', error)
      setError('حدث خطأ في تفعيل الإشعارات')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSkip = () => {
    console.log('⏭️ تم تخطي تفعيل الإشعارات')
    onClose()
  }

  if (permission === 'granted') {
    return null
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Bell className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">تفعيل الإشعارات</h2>
              <p className="text-sm text-gray-600">احصل على تحديثات فورية</p>
            </div>
          </div>
          <button
            onClick={handleSkip}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="mb-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-gray-900">إشعارات الدورات الجديدة</h3>
                <p className="text-sm text-gray-600">احصل على إشعار فوري عند إضافة دورات جديدة</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-gray-900">تحديثات مهمة</h3>
                <p className="text-sm text-gray-600">إشعارات حول التحديثات والإعلانات المهمة</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-gray-900">تذكيرات الدفع</h3>
                <p className="text-sm text-gray-600">تذكيرات بمواعيد الدفع والمدفوعات المستحقة</p>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        )}


        <div className="flex gap-3">
          <button
            onClick={handleSkip}
            disabled={isLoading}
            className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            لاحقاً
          </button>
          <button
            onClick={handleEnableNotifications}
            disabled={isLoading}
            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                جاري التفعيل...
              </div>
            ) : (
              'تفعيل الإشعارات'
            )}
          </button>
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-xs text-blue-800 text-center">
            🔒 نحن نحترم خصوصيتك. يمكنك إلغاء الإشعارات في أي وقت من إعدادات المتصفح.
          </p>
        </div>
      </div>
    </div>
  )
}

export function useNotificationPermission() {
  const [showModal, setShowModal] = useState(false)
  const [hasShownModal, setHasShownModal] = useState(false)

  const showPermissionModal = () => {
    if (!hasShownModal) {
      setShowModal(true)
      setHasShownModal(true)
    }
  }

  const hidePermissionModal = () => {
    setShowModal(false)
  }

  const resetModal = () => {
    setHasShownModal(false)
    setShowModal(false)
  }

  return {
    showModal,
    showPermissionModal,
    hidePermissionModal,
    resetModal
  }
}

export default NotificationPermissionModal
