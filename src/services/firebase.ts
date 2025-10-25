/**
 * خدمة Firebase الأساسية
 * 
 * هذا الملف يقوم بـ:
 * 1. تهيئة تطبيق Firebase باستخدام الإعدادات
 * 2. تهيئة خدمة Cloud Messaging للإشعارات
 * 3. التأكد من أن الكود يعمل فقط في المتصفح (ليس في الخادم)
 */

import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getMessaging, type Messaging } from 'firebase/messaging'
import { firebaseConfig } from '../config/firebase.config'

// تهيئة تطبيق Firebase
const app: FirebaseApp = initializeApp(firebaseConfig)

// تهيئة خدمة Cloud Messaging
let messaging: Messaging | undefined

// التحقق من أننا في بيئة المتصفح وليس الخادم
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    messaging = getMessaging(app)
    console.log('✅ Firebase Messaging initialized successfully')
  } catch (error) {
    console.error('❌ Error initializing Firebase Messaging:', error)
  }
} else {
  console.warn('⚠️ Firebase Messaging not available in this environment')
}

export { app, messaging }

/**
 * شرح المتغيرات:
 * 
 * app: مثيل تطبيق Firebase الرئيسي
 * messaging: خدمة الإشعارات (متاحة فقط في المتصفح)
 * 
 * لماذا التحقق من window و serviceWorker؟
 * - window: للتأكد أننا في المتصفح وليس في Node.js (الخادم)
 * - serviceWorker: للتأكد أن المتصفح يدعم Service Workers (مطلوب للإشعارات)
 */
