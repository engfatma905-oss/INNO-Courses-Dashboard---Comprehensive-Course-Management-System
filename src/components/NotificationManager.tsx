/**
 * مكون إدارة الإشعارات
 * 
 * هذا المكون يقوم بـ:
 * 1. إعداد الإشعارات عند تحميل التطبيق
 * 2. الاستماع للإشعارات في المقدمة
 * 3. عرض إشعارات مخصصة في واجهة المستخدم
 * 4. إدارة حالة الإشعارات
 */

import React, { useEffect, useState, useCallback } from 'react'
import { 
  setupNotifications, 
  onForegroundMessage, 
  checkNotificationPermission,
  showBrowserNotification,
  type NotificationPayload 
} from '../services/notificationService'

// واجهة بيانات الإشعار المحلي
interface LocalNotification extends NotificationPayload {
  id: string
  timestamp: Date
  read: boolean
}

// واجهة خصائص المكون
interface NotificationManagerProps {
  userId?: string
  onNotificationReceived?: (notification: NotificationPayload) => void
}

export function NotificationManager({ userId, onNotificationReceived }: NotificationManagerProps) {
  // حالة الإشعارات المحلية
  const [notifications, setNotifications] = useState<LocalNotification[]>([])
  const [isEnabled, setIsEnabled] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [isLoading, setIsLoading] = useState(false)

  /**
   * تحديث حالة الإذن
   */
  const updatePermissionStatus = useCallback(() => {
    const currentPermission = checkNotificationPermission()
    setPermission(currentPermission)
    setIsEnabled(currentPermission === 'granted')
  }, [])

  /**
   * إعداد الإشعارات
   */
  const enableNotifications = useCallback(async () => {
    if (!userId) {
      console.warn('⚠️ لا يوجد معرف مستخدم لإعداد الإشعارات')
      return
    }

    setIsLoading(true)
    try {
      const result = await setupNotifications(userId)
      
      if (result.success) {
        setIsEnabled(true)
        updatePermissionStatus()
        console.log('✅ تم تفعيل الإشعارات بنجاح')
      } else {
        console.error('❌ فشل في تفعيل الإشعارات:', result.error)
        alert(`فشل في تفعيل الإشعارات: ${result.error}`)
      }
    } catch (error) {
      console.error('❌ خطأ في تفعيل الإشعارات:', error)
      alert('حدث خطأ في تفعيل الإشعارات')
    } finally {
      setIsLoading(false)
    }
  }, [userId, updatePermissionStatus])

  /**
   * إضافة إشعار جديد إلى القائمة المحلية
   */
  const addNotification = useCallback((notification: NotificationPayload) => {
    const newNotification: LocalNotification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    }

    setNotifications(prev => [newNotification, ...prev])
    
    // استدعاء الدالة المعطاة من المكون الأب
    if (onNotificationReceived) {
      onNotificationReceived(notification)
    }
  }, [onNotificationReceived])

  /**
   * عرض إشعار في المتصفح
   */
  const showNotification = useCallback((notification: NotificationPayload) => {
    showBrowserNotification(notification)
    addNotification(notification)
  }, [addNotification])

  /**
   * تمييز إشعار كمقروء
   */
  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    )
  }, [])

  /**
   * حذف إشعار
   */
  const removeNotification = useCallback((notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId))
  }, [])

  /**
   * حذف جميع الإشعارات
   */
  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  /**
   * تأثير إعداد الإشعارات عند تحميل المكون
   */
  useEffect(() => {
    updatePermissionStatus()
  }, [updatePermissionStatus])

  /**
   * تأثير الاستماع للإشعارات في المقدمة
   */
  useEffect(() => {
    if (!isEnabled) return

    // الاستماع للإشعارات الجديدة
    const unsubscribe = onForegroundMessage((notification) => {
      console.log('📨 تم استلام إشعار جديد في المقدمة:', notification)
      showNotification(notification)
    })

    // تنظيف الاستماع عند إلغاء تحميل المكون
    return unsubscribe
  }, [isEnabled, showNotification])

  /**
   * تأثير تحديث الإذن عند تغييره
   * نستخدم Permissions API بدلاً من أحداث Notification غير المدعومة
   */
  useEffect(() => {
    let permissionStatus: PermissionStatus | null = null

    const subscribeToPermission = async () => {
      // التحقق من دعم Permissions API
      // بعض المتصفحات لا تدعم navigator.permissions
      // كما أن TypeScript لا يعرف الاسم 'notifications' ضمن PermissionName دائماً
      // لذا نستخدم cast لتجنب أخطاء الأنواع
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const permApi = (navigator as any)?.permissions
      if (!permApi?.query) return

      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const status: PermissionStatus = await permApi.query({ name: 'notifications' as any })
        permissionStatus = status
        status.onchange = () => {
          updatePermissionStatus()
        }
      } catch (e) {
        // تجاهل الأخطاء في المتصفحات غير المدعومة
      }
    }

    subscribeToPermission()

    return () => {
      if (permissionStatus) {
        permissionStatus.onchange = null
      }
    }
  }, [updatePermissionStatus])

  // إذا لم يكن هناك معرف مستخدم، لا نعرض أي شيء
  if (!userId) {
    return null
  }

  return (
    <div className="notification-manager">
      {/* زر تفعيل الإشعارات */}
      {!isEnabled && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-blue-900">
                تفعيل الإشعارات
              </h3>
              <p className="text-blue-700 text-sm">
                احصل على إشعارات فورية حول الدورات الجديدة والتحديثات المهمة
              </p>
            </div>
            <button
              onClick={enableNotifications}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'جاري التفعيل...' : 'تفعيل الإشعارات'}
            </button>
          </div>
        </div>
      )}

      {/* حالة الإذن */}
      {permission === 'denied' && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <div className="text-red-600 mr-2">⚠️</div>
            <div>
              <h3 className="text-lg font-semibold text-red-900">
                الإشعارات معطلة
              </h3>
              <p className="text-red-700 text-sm">
                يرجى السماح بالإشعارات من إعدادات المتصفح لإعادة تفعيلها
              </p>
            </div>
          </div>
        </div>
      )}

      {/* قائمة الإشعارات المحلية */}
      {notifications.length > 0 && (
        <div className="notifications-list">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-900">
              الإشعارات ({notifications.length})
            </h3>
            <button
              onClick={clearAllNotifications}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              مسح الكل
            </button>
          </div>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-3 border rounded-lg ${
                  notification.read 
                    ? 'bg-gray-50 border-gray-200' 
                    : 'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {notification.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {notification.body}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {notification.timestamp.toLocaleString('ar-SA')}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-2 mr-2">
                    {!notification.read && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        تمييز كمقروء
                      </button>
                    )}
                    <button
                      onClick={() => removeNotification(notification.id)}
                      className="text-xs text-red-600 hover:text-red-800"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}

/**
 * Hook مخصص لإدارة الإشعارات
 * يمكن استخدامه في أي مكون آخر
 */
export function useNotifications(userId?: string) {
  const [notifications, setNotifications] = useState<LocalNotification[]>([])
  const [isEnabled, setIsEnabled] = useState(false)

  const addNotification = useCallback((notification: NotificationPayload) => {
    const newNotification: LocalNotification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    }
    setNotifications(prev => [newNotification, ...prev])
  }, [])

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    )
  }, [])

  const removeNotification = useCallback((notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId))
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  return {
    notifications,
    isEnabled,
    addNotification,
    markAsRead,
    removeNotification,
    clearAllNotifications,
    unreadCount: notifications.filter(n => !n.read).length
  }
}

/**
 * شرح كيفية استخدام هذا المكون:
 * 
 * 1. ضع NotificationManager في التطبيق الرئيسي
 * 2. مرر معرف المستخدم إليه
 * 3. يمكنك استخدام useNotifications hook في مكونات أخرى
 * 4. المكون يتعامل تلقائياً مع الإشعارات الواردة
 */
