/**
 * Service Worker للإشعارات
 * 
 * هذا الملف يعمل في الخلفية ويتعامل مع:
 * 1. الإشعارات عندما يكون التطبيق مغلق أو في الخلفية
 * 2. عرض الإشعارات للمستخدم
 * 3. التعامل مع النقر على الإشعارات
 * 
 * ملاحظة: هذا الملف يجب أن يكون في مجلد public/ وليس src/
 */

// تحميل مكتبات Firebase للـ Service Worker
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js')

// تهيئة Firebase في Service Worker
// استبدل هذه القيم بالمفاتيح الحقيقية من Firebase Console
firebase.initializeApp({
  apiKey: "AIzaSyCzZ0_U85UsIxhK1S97j-_wx5HCKwDouzQ",
  authDomain: "inno-courses-fcbac.firebaseapp.com",
  projectId: "inno-courses-fcbac",
  storageBucket: "inno-courses-fcbac.firebasestorage.app",
  messagingSenderId: "43415014698",
  appId: "1:43415014698:web:3115c5bbc7c58e6334a253"
})

// الحصول على خدمة Messaging
const messaging = firebase.messaging()

/**
 * التعامل مع الإشعارات في الخلفية
 * 
 * عندما يرسل الخادم إشعاراً والمستخدم لا يكون في التطبيق،
 * يتم استدعاء هذه الدالة تلقائياً
 */
messaging.onBackgroundMessage((payload) => {
  console.log('📨 تم استلام إشعار في الخلفية:', payload)
  
  // استخراج بيانات الإشعار
  const notificationTitle = payload.notification?.title || 'إشعار جديد'
  const notificationOptions = {
    body: payload.notification?.body || 'لديك إشعار جديد من INNO Courses',
    icon: payload.notification?.icon || '/logo192.png', // أيقونة الإشعار
    badge: '/logo192.png', // أيقونة صغيرة في شريط المهام
    image: payload.notification?.image, // صورة كبيرة (اختيارية)
    data: payload.data || {}, // بيانات إضافية للتعامل معها عند النقر
    tag: 'inno-courses-notification', // لتجميع الإشعارات المتشابهة
    requireInteraction: true, // الإشعار يبقى حتى ينقر عليه المستخدم
    actions: [
      {
        action: 'open',
        title: 'فتح التطبيق'
      },
      {
        action: 'dismiss',
        title: 'إغلاق'
      }
    ]
  }

  // عرض الإشعار للمستخدم
  self.registration.showNotification(notificationTitle, notificationOptions)
})

/**
 * التعامل مع النقر على الإشعارات
 * 
 * عندما ينقر المستخدم على إشعار، يتم استدعاء هذه الدالة
 */
self.addEventListener('notificationclick', (event) => {
  console.log('👆 تم النقر على إشعار:', event.notification)
  
  // إغلاق الإشعار
  event.notification.close()
  
  // تحديد الإجراء المطلوب
  const action = event.action
  const notificationData = event.notification.data || {}
  
  if (action === 'dismiss') {
    // المستخدم اختار إغلاق الإشعار
    return
  }
  
  // تحديد الرابط المطلوب فتحه
  const urlToOpen = notificationData.url || '/'
  
  // البحث عن نافذة مفتوحة للتطبيق
  event.waitUntil(
    clients.matchAll({ 
      type: 'window', 
      includeUncontrolled: true 
    }).then((clientList) => {
      // إذا كان التطبيق مفتوح بالفعل، ركز عليه
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus()
        }
      }
      
      // إذا لم يكن التطبيق مفتوح، افتح نافذة جديدة
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen)
      }
    })
  )
})

/**
 * التعامل مع إغلاق الإشعارات
 */
self.addEventListener('notificationclose', (event) => {
  console.log('❌ تم إغلاق إشعار:', event.notification)
  
  // يمكنك هنا إرسال إحصائيات عن الإشعارات المغلقة
  // أو تحديث حالة الإشعار في قاعدة البيانات
})

/**
 * تسجيل Service Worker عند التثبيت
 */
self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker installed')
  self.skipWaiting() // تفعيل Service Worker الجديد فوراً
})

/**
 * تفعيل Service Worker
 */
self.addEventListener('activate', (event) => {
  console.log('✅ Service Worker activated')
  event.waitUntil(self.clients.claim()) // السيطرة على جميع النوافذ المفتوحة
})

/**
 * شرح كيفية عمل هذا الملف:
 * 
 * 1. عند تثبيت التطبيق، يتم تسجيل هذا Service Worker
 * 2. عندما يرسل الخادم إشعاراً، يتم استلامه هنا
 * 3. يتم عرض الإشعار للمستخدم حتى لو كان التطبيق مغلق
 * 4. عند النقر على الإشعار، يتم فتح التطبيق أو التركيز عليه
 * 5. يمكن للمستخدم التفاعل مع الإشعار (فتح أو إغلاق)
 */
