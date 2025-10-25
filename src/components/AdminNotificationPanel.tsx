/**
 * واجهة الإدمن لإرسال الإشعارات
 * 
 * هذا المكون يسمح للإدمن بـ:
 * 1. إرسال إشعارات لجميع الطلاب
 * 2. إرسال إشعارات لطلاب دورة معينة
 * 3. إرسال إشعارات لطالب محدد
 * 4. معاينة الإشعار قبل الإرسال
 * 5. جدولة الإشعارات للإرسال لاحقاً
 */

import { useState, useEffect } from 'react'
import Button from './UI/Button'
import { Card } from './UI/Card'

// أنواع الإشعارات المختلفة
type NotificationType = 'general' | 'course' | 'student' | 'scheduled'

// واجهة بيانات الإشعار المرسل
interface NotificationData {
  title: string
  body: string
  image?: string
  url?: string
  data?: Record<string, any>
}

// واجهة بيانات الإرسال
interface SendNotificationData {
  type: NotificationType
  notification: NotificationData
  targetIds?: string[] // معرفات الطلاب أو الدورات
  scheduledAt?: Date // وقت الإرسال المجدول
}

export function AdminNotificationPanel() {
  // حالة النموذج
  const [formData, setFormData] = useState<SendNotificationData>({
    type: 'general',
    notification: {
      title: '',
      body: '',
      image: '',
      url: '',
      data: {}
    },
    targetIds: [],
    scheduledAt: undefined
  })

  // حالة الواجهة
  const [isLoading, setIsLoading] = useState(false)
  const [isPreviewMode, setIsPreviewMode] = useState(false)
  const [previewNotification, setPreviewNotification] = useState<NotificationData | null>(null)
  const [sendHistory, setSendHistory] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])

  /**
   * تحميل بيانات الطلاب والدورات
   */
  useEffect(() => {
    // محاكاة تحميل البيانات - استبدل هذا بـ API حقيقي
    setStudents([
      { id: '1', name: 'أحمد محمد', email: 'ahmed@example.com' },
      { id: '2', name: 'فاطمة علي', email: 'fatima@example.com' },
      { id: '3', name: 'محمد حسن', email: 'mohamed@example.com' }
    ])

    setCourses([
      { id: '1', title: 'دورة React المتقدمة', students: ['1', '2'] },
      { id: '2', title: 'دورة TypeScript الأساسية', students: ['2', '3'] },
      { id: '3', title: 'دورة Node.js للمبتدئين', students: ['1', '3'] }
    ])
  }, [])

  /**
   * تحديث بيانات النموذج
   */
  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  /**
   * تحديث بيانات الإشعار
   */
  const updateNotification = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      notification: {
        ...prev.notification,
        [field]: value
      }
    }))
  }

  /**
   * معاينة الإشعار
   */
  const handlePreviewNotification = () => {
    if (!formData.notification.title || !formData.notification.body) {
      alert('يرجى ملء عنوان الإشعار والمحتوى')
      return
    }

    setPreviewNotification(formData.notification)
    setIsPreviewMode(true)
  }

  /**
   * إرسال الإشعار
   */
  const sendNotification = async () => {
    if (!formData.notification.title || !formData.notification.body) {
      alert('يرجى ملء جميع الحقول المطلوبة')
      return
    }

    setIsLoading(true)
    try {
      // محاكاة إرسال الإشعار - استبدل هذا بـ API حقيقي
      const response = await fetch('/api/send-notification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error('فشل في إرسال الإشعار')
      }

      const result = await response.json()
      
      // إضافة إلى سجل الإرسال
      setSendHistory(prev => [{
        id: Date.now(),
        ...formData,
        sentAt: new Date(),
        status: 'sent',
        recipients: result.recipients
      }, ...prev])

      // إعادة تعيين النموذج
      setFormData({
        type: 'general',
        notification: {
          title: '',
          body: '',
          image: '',
          url: '',
          data: {}
        },
        targetIds: [],
        scheduledAt: undefined
      })

      alert('تم إرسال الإشعار بنجاح!')
    } catch (error) {
      console.error('خطأ في إرسال الإشعار:', error)
      alert('حدث خطأ في إرسال الإشعار')
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * إلغاء المعاينة
   */
  const cancelPreview = () => {
    setIsPreviewMode(false)
    setPreviewNotification(null)
  }

  /**
   * الحصول على قائمة المستهدفين بناءً على النوع
   */
  const getTargetOptions = () => {
    switch (formData.type) {
      case 'student':
        return students.map(student => ({
          value: student.id,
          label: `${student.name} (${student.email})`
        }))
      case 'course':
        return courses.map(course => ({
          value: course.id,
          label: course.title
        }))
      default:
        return []
    }
  }

  if (isPreviewMode && previewNotification) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">معاينة الإشعار</h2>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={cancelPreview}
              >
                إلغاء
              </Button>
              <Button
                onClick={sendNotification}
                disabled={isLoading}
              >
                {isLoading ? 'جاري الإرسال...' : 'إرسال الإشعار'}
              </Button>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-start space-x-3">
              <img
                src={previewNotification.image || '/logo192.png'}
                alt="أيقونة الإشعار"
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {previewNotification.title}
                </h3>
                <p className="text-gray-600 mt-1">
                  {previewNotification.body}
                </p>
                {previewNotification.url && (
                  <p className="text-blue-600 text-sm mt-2">
                    رابط: {previewNotification.url}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">تفاصيل الإرسال:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>النوع: {formData.type === 'general' ? 'جميع الطلاب' : formData.type === 'course' ? 'دورة محددة' : 'طالب محدد'}</li>
              <li>المستهدفون: {formData.targetIds?.length || 'جميع الطلاب'}</li>
              {formData.scheduledAt && (
                <li>مجدول للإرسال: {formData.scheduledAt.toLocaleString('ar-SA')}</li>
              )}
            </ul>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">إرسال الإشعارات</h1>
        <p className="text-gray-600 mt-2">
          أرسل إشعارات للطلاب حول الدورات والتحديثات المهمة
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* نموذج الإرسال */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">إنشاء إشعار جديد</h2>
          
          <div className="space-y-4">
            {/* نوع الإشعار */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                نوع الإشعار
              </label>
              <select
                value={formData.type}
                onChange={(e) => updateFormData('type', e.target.value as NotificationType)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="general">جميع الطلاب</option>
                <option value="course">دورة محددة</option>
                <option value="student">طالب محدد</option>
                <option value="scheduled">مجدول للإرسال</option>
              </select>
            </div>

            {/* اختيار المستهدفين */}
            {(formData.type === 'student' || formData.type === 'course') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {formData.type === 'student' ? 'اختر الطلاب' : 'اختر الدورة'}
                </label>
                <select
                  multiple
                  value={formData.targetIds || []}
                  onChange={(e) => {
                    const selectedIds = Array.from(e.target.selectedOptions, option => option.value)
                    updateFormData('targetIds', selectedIds)
                  }}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {getTargetOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* جدولة الإرسال */}
            {formData.type === 'scheduled' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  وقت الإرسال
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduledAt ? formData.scheduledAt.toISOString().slice(0, 16) : ''}
                  onChange={(e) => updateFormData('scheduledAt', e.target.value ? new Date(e.target.value) : undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            )}

            {/* عنوان الإشعار */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                عنوان الإشعار *
              </label>
              <input
                type="text"
                value={formData.notification.title}
                onChange={(e) => updateNotification('title', e.target.value)}
                placeholder="مثال: دورة جديدة متاحة!"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* محتوى الإشعار */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                محتوى الإشعار *
              </label>
              <textarea
                value={formData.notification.body}
                onChange={(e) => updateNotification('body', e.target.value)}
                placeholder="اكتب محتوى الإشعار هنا..."
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* صورة الإشعار */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رابط الصورة (اختياري)
              </label>
              <input
                type="url"
                value={formData.notification.image || ''}
                onChange={(e) => updateNotification('image', e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* رابط الإشعار */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رابط الإشعار (اختياري)
              </label>
              <input
                type="url"
                value={formData.notification.url || ''}
                onChange={(e) => updateNotification('url', e.target.value)}
                placeholder="https://example.com/page"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* أزرار الإجراءات */}
            <div className="flex space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={handlePreviewNotification}
                disabled={!formData.notification.title || !formData.notification.body}
              >
                معاينة الإشعار
              </Button>
              <Button
                onClick={sendNotification}
                disabled={isLoading || !formData.notification.title || !formData.notification.body}
              >
                {isLoading ? 'جاري الإرسال...' : 'إرسال فوري'}
              </Button>
            </div>
          </div>
        </Card>

        {/* سجل الإرسال */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">سجل الإرسال</h2>
          
          {sendHistory.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>لم يتم إرسال أي إشعارات بعد</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {sendHistory.map((item) => (
                <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.notification.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{item.notification.body}</p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                        <span>النوع: {item.type}</span>
                        <span>المستهدفون: {item.recipients || 'غير محدد'}</span>
                        <span>الوقت: {item.sentAt.toLocaleString('ar-SA')}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        item.status === 'sent' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.status === 'sent' ? 'تم الإرسال' : 'مجدول'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* نصائح للمستخدم */}
      <Card className="mt-6 p-6 bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">نصائح لإرسال إشعارات فعالة</h3>
        <ul className="text-blue-800 space-y-2 text-sm">
          <li>• استخدم عناوين واضحة ومختصرة (أقل من 50 حرف)</li>
          <li>• اكتب محتوى مفيد ومباشر (أقل من 150 حرف)</li>
          <li>• أضف صور جذابة لزيادة التفاعل</li>
          <li>• استخدم الروابط لتوجيه الطلاب لصفحات محددة</li>
          <li>• تجنب الإرسال المتكرر لتجنب إزعاج الطلاب</li>
        </ul>
      </Card>
    </div>
  )
}

/**
 * شرح كيفية استخدام هذا المكون:
 * 
 * 1. ضع AdminNotificationPanel في صفحة الإدمن
 * 2. المكون يتعامل مع جميع أنواع الإشعارات
 * 3. يمكن معاينة الإشعار قبل الإرسال
 * 4. يحتفظ بسجل للإشعارات المرسلة
 * 5. يدعم الجدولة للإرسال لاحقاً
 */
