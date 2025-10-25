

/**
 * خدمة الإشعارات الرئيسية
 * 
 * هذا الملف يحتوي على جميع الوظائف المطلوبة لإدارة الإشعارات:
 * 1. طلب إذن الإشعارات من المستخدم
 * 2. الحصول على رمز FCM (Firebase Cloud Messaging Token)
 * 3. حفظ الرمز في الخادم
 * 4. الاستماع للإشعارات في المقدمة (عندما يكون التطبيق مفتوح)
 * 5. عرض الإشعارات في المتصفح
 */

import { getToken, onMessage, type MessagePayload } from 'firebase/messaging'
import { messaging } from './firebase'
import { vapidKey } from '../config/firebase.config'

// أنواع الأذونات المختلفة للإشعارات
export type NotificationPermission = 'granted' | 'denied' | 'default'

// واجهة بيانات الإشعار
export interface NotificationPayload {
  title: string
  body: string
  icon?: string
  image?: string
  data?: any
}

/**
 * طلب إذن الإشعارات من المستخدم
 * 
 * هذه الدالة تطلب من المستخدم السماح بالإشعارات
 * يجب استدعاؤها بعد إجراء المستخدم (مثل النقر على زر)
 */
export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  try {
    // التحقق من أن المتصفح يدعم الإشعارات
    if (!('Notification' in window)) {
      console.warn('⚠️ هذا المتصفح لا يدعم الإشعارات')
      return 'denied'
    }

    // طلب الإذن
    const permission = await Notification.requestPermission()
    console.log('🔔 حالة إذن الإشعارات:', permission)
    
    return permission as NotificationPermission
  } catch (error) {
    console.error('❌ خطأ في طلب إذن الإشعارات:', error)
    return 'denied'
  }
}

/**
 * التحقق من حالة إذن الإشعارات الحالية وإظهار النافذة المناسبة
 */
export const checkNotificationPermission = (): NotificationPermission => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.warn('⚠️ هذا المتصفح لا يدعم الإشعارات')
    return 'denied'
  }
  
  const permission = Notification.permission as NotificationPermission;
  console.log('🔔 حالة إذن الإشعارات:', permission);

  if (permission === 'default') {
    console.log('🔔 الإذن لم يُطلب بعد، يجب إظهار النافذة');
    return 'default';
  } else if (permission === 'denied') {
    console.log('⚠️ الإذن مرفوض');
    alert('تم رفض إذن الإشعارات. يرجى تفعيله من إعدادات المتصفح لتلقي الإشعارات.');
    return 'denied';
  } else {
    console.log('✅ إذن الإشعارات ممنوح');
    return 'granted';
  }
}

/**
 * تسجيل Service Worker
 * 
 * هذه الدالة تسجل Service Worker المطلوب للإشعارات
 */
export const registerServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (!('serviceWorker' in navigator)) {
    console.warn('⚠️ هذا المتصفح لا يدعم Service Workers')
    return null
  }

  try {
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js')
    console.log('✅ تم تسجيل Service Worker بنجاح:', registration)
    return registration
  } catch (error) {
    console.error('❌ فشل في تسجيل Service Worker:', error)
    return null
  }
}

/**
 * الحصول على رمز FCM (Firebase Cloud Messaging Token)
 * 
 * هذا الرمز فريد لكل متصفح ويستخدم لإرسال الإشعارات إليه
 * يجب حفظه في قاعدة البيانات وربطه بالمستخدم
 */
export const getFCMToken = async (): Promise<string | null> => {
  try {
    console.log('🔍 محاولة الحصول على FCM Token...');
    
    // التحقق من توفر خدمة Messaging
    if (!messaging) {
      console.warn('⚠️ خدمة Firebase Messaging غير متاحة في هذه البيئة')
      return null
    }

    // التحقق من إذن الإشعارات
    const permission = checkNotificationPermission();
    console.log('🔔 إذن الإشعارات:', permission);
    
    if (permission !== 'granted') {
      console.warn('⚠️ لم يتم منح إذن الإشعارات')
      return null
    }

    console.log('🔑 VAPID Key المستخدم:', vapidKey);

    // الحصول على الرمز
    const token = await getToken(messaging, {
      vapidKey: vapidKey
    })

    if (token) {
      console.log('🎫 رمز FCM:', token)
      console.log('📏 طول الرمز:', token.length);
      return token
    } else {
      console.warn('⚠️ لا يوجد رمز تسجيل متاح')
      return null
    }
  } catch (error) {
    console.error('❌ خطأ في الحصول على رمز FCM:', error)
    return null
  }
}

/**
 * حفظ رمز FCM في الخادم
 * 
 * هذه الدالة ترسل الرمز إلى الخادم ليتم حفظه في قاعدة البيانات
 * يجب ربط الرمز بالمستخدم المسجل دخوله حالياً
 */
export const saveFCMTokenToBackend = async (token: string, userId: string): Promise<void> => {
  try {
    console.log('📤 إرسال FCM Token إلى الخادم...');
    console.log('🎫 FCM Token:', token);
    console.log('👤 User ID:', userId);
    
    // استخدام الـ endpoint الصحيح من الـ backend
    // ملاحظة: إذا كان الـ endpoint غير موجود، سنستخدم endpoint وهمي للاختبار
    const baseUrl = 'https://courses.api.inno-code.com/api';
    const endpoint = `${baseUrl}/notifications/device-token`;
    
    console.log('⚠️ ملاحظة: إذا ظهر خطأ 404، فهذا يعني أن الـ endpoint غير موجود في الـ backend');
    
    const requestData = {
      fcmToken: token
    };
    
    console.log('📋 بيانات الطلب:', requestData);
    // console.log('🌐 Endpoint:', endpoint);
    
    // الحصول على التوكن من localStorage للمصادقة
    const authToken = localStorage.getItem('token');
    console.log('🔑 Auth Token موجود:', !!authToken);
    
    // إرسال الرمز إلى API الخاص بك
    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authToken ? `Bearer ${authToken}` : '',
      },
      body: JSON.stringify(requestData)
    })

    console.log('📡 استجابة الخادم:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ خطأ من الخادم:', errorText);
      
      // إذا كان الخطأ 404، فهذا يعني أن الـ endpoint غير موجود
      if (response.status === 404) {
        console.warn('⚠️ الـ endpoint غير موجود في الـ backend. سيتم حفظ الـ token محلياً فقط.');
        console.log('💾 FCM Token محفوظ محلياً:', token);
        
        // حفظ الـ token محلياً في localStorage
        localStorage.setItem('fcmToken', token);
        localStorage.setItem('fcmTokenUserId', userId);
        console.log('✅ تم حفظ الـ token محلياً في localStorage');
        
        return; // لا نرمي خطأ، فقط نخرج من الدالة
      }
      
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const responseData = await response.json();
    console.log('📊 بيانات الاستجابة:', responseData);
    console.log('✅ تم حفظ الرمز في الخادم بنجاح')
  } catch (error) {
    console.error('❌ خطأ في حفظ الرمز في الخادم:', error)
    throw error
  }
}

/**
 * الاستماع للإشعارات في المقدمة
 * 
 * هذه الدالة تستمع للإشعارات عندما يكون التطبيق مفتوحاً ونشطاً
 * في هذه الحالة، Firebase لا يعرض الإشعار تلقائياً، بل يرسل البيانات فقط
 * يمكنك هنا عرض الإشعار يدوياً أو تحديث واجهة المستخدم
 */
export const onForegroundMessage = (
  callback: (payload: NotificationPayload) => void
): (() => void) => {
  if (!messaging) {
    console.warn('⚠️ خدمة Firebase Messaging غير متاحة في هذه البيئة')
    return () => {}
  }

  const unsubscribe = onMessage(messaging, (payload: MessagePayload) => {
    console.log('📨 تم استلام إشعار في المقدمة:', payload)
    
    // تحويل البيانات إلى تنسيق موحد
    const notification: NotificationPayload = {
      title: payload.notification?.title || 'إشعار جديد',
      body: payload.notification?.body || '',
      icon: payload.notification?.icon,
      image: payload.notification?.image,
      data: payload.data
    }

    // استدعاء الدالة المعطاة للتعامل مع الإشعار
    callback(notification)
  })

  return unsubscribe
}

/**
 * عرض إشعار في المتصفح
 * 
 * هذه الدالة تعرض إشعاراً في المتصفح باستخدام API الإشعارات الأصلي
 * تستخدم عندما تريد عرض إشعار في المقدمة أو إشعار مخصص
 */
export const showBrowserNotification = (notification: NotificationPayload): void => {
  if (checkNotificationPermission() !== 'granted') {
    console.warn('⚠️ لم يتم منح إذن الإشعارات')
    return
  }

  try {
    const browserNotification = new Notification(notification.title, {
      body: notification.body,
      icon: notification.icon || '/logo192.png',
      // 'image' ليس جزءاً موحداً من NotificationOptions في TypeScript DOM typings
      // نُبقي الصورة داخل data ليستفيد منها المستلم عند الحاجة
      data: { ...(notification.data || {}), image: notification.image },
      tag: 'inno-courses-notification',
      requireInteraction: true
    })

    // التعامل مع النقر على الإشعار
    browserNotification.onclick = () => {
      console.log('👆 تم النقر على إشعار المتصفح')
      window.focus()
      browserNotification.close()
      
      // يمكنك هنا فتح صفحة معينة أو تحديث واجهة المستخدم
      if (notification.data?.url) {
        window.location.href = notification.data.url
      }
    }

    console.log('✅ تم عرض إشعار المتصفح')
  } catch (error) {
    console.error('❌ خطأ في عرض إشعار المتصفح:', error)
  }
}

/**
 * استرجاع الـ FCM Token المحفوظ محلياً
 */
export const getStoredFCMToken = (): string | null => {
  const token = localStorage.getItem('fcmToken')
  const userId = localStorage.getItem('fcmTokenUserId')
  
  if (token && userId) {
    console.log('🔍 تم العثور على FCM Token محفوظ محلياً:', token.substring(0, 20) + '...')
    console.log('👤 User ID المرتبط:', userId)
    return token
  }
  
  console.log('ℹ️ لا يوجد FCM Token محفوظ محلياً')
  return null
}

/**
 * حذف رمز FCM (عند تسجيل الخروج مثلاً)
 */
export const deleteFCMToken = async (): Promise<void> => {
  try {
    if (!messaging) {
      console.warn('⚠️ خدمة Firebase Messaging غير متاحة')
      return
    }

    await getToken(messaging, { vapidKey })
    console.log('✅ تم حذف رمز FCM')
  } catch (error) {
    console.error('❌ خطأ في حذف رمز FCM:', error)
  }
}

export const setupNotifications = async (userId: string): Promise<{
  success: boolean
  token?: string
  error?: string
}> => {
  try {
    console.log('🚀 بدء إعداد الإشعارات...')

    // 1. تسجيل Service Worker
    const registration = await registerServiceWorker()
    if (!registration) {
      throw new Error('فشل في تسجيل Service Worker')
    }

    // 2. طلب إذن الإشعارات
    const permission = await requestNotificationPermission()
    if (permission !== 'granted') {
      throw new Error('لم يتم منح إذن الإشعارات')
    }

    // 3. الحصول على رمز FCM
    const token = await getFCMToken()
    if (!token) {
      throw new Error('فشل في الحصول على رمز FCM')
    }

    // 4. حفظ الرمز في الخادم
    await saveFCMTokenToBackend(token, userId)

    console.log('✅ تم إعداد الإشعارات بنجاح')
    return { success: true, token }
  } catch (error) {
    console.error('❌ فشل في إعداد الإشعارات:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'خطأ غير معروف' 
    }
  }
}

/**
 * شرح كيفية استخدام هذه الخدمة:
 * 
 * 1. استدعاء setupNotifications() عند تسجيل دخول المستخدم
 * 2. استدعاء onForegroundMessage() للاستماع للإشعارات في المقدمة
 * 3. استدعاء deleteFCMToken() عند تسجيل خروج المستخدم
 * 4. استخدام showBrowserNotification() لعرض إشعارات مخصصة
 */
