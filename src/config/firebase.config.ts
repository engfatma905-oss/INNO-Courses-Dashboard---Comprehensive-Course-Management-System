/**
 * إعدادات Firebase للمشروع
 * 
 * كيفية الحصول على هذه المفاتيح:
 * 1. اذهب إلى Firebase Console (https://console.firebase.google.com)
 * 2. اختر مشروعك أو أنشئ مشروع جديد
 * 3. اذهب إلى Project Settings (أيقونة الترس)
 * 4. في تبويب General، اذهب إلى قسم "Your apps"
 * 5. اضغط على أيقونة الويب </>
 * 6. سجل التطبيق وانسخ كائن الإعدادات
 * 
 * للحصول على VAPID Key:
 * 1. في Project Settings، اذهب إلى تبويب Cloud Messaging
 * 2. تحت Web configuration، ابحث عن Web Push certificates
 * 3. اضغط على "Generate key pair"
 * 4. انسخ المفتاح المُولد
 */

export const firebaseConfig = {
  apiKey: "AIzaSyCzZ0_U85UsIxhK1S97j-_wx5HCKwDouzQ",
  authDomain: "inno-courses-fcbac.firebaseapp.com",
  projectId: "inno-courses-fcbac",
  storageBucket: "inno-courses-fcbac.firebasestorage.app",
  messagingSenderId: "43415014698",
  appId: "1:43415014698:web:3115c5bbc7c58e6334a253",
  measurementId: "G-LYR5FSCLYT" // اختياري
}

// مفتاح VAPID للإشعارات - احصل عليه من Cloud Messaging tab
export const vapidKey = "BI_G7GoD2KNAPBEyN-aaoL3kS5CQJhH72SLutq11ebD5dSMBSF27WmgjwWo66_KJydONDJOnndWGZ9iMsAOaJzI"

/**
 * ملاحظات مهمة:
 * - هذه المفاتيح آمنة للعرض في الكود الأمامي (Frontend)
 * - لا تضع مفاتيح الخادم (Server keys) هنا
 * - تأكد من استبدال جميع القيم المبدئية بالمفاتيح الحقيقية
 */