# نظام الإشعارات - INNO Courses Dashboard

## نظرة عامة

تم إنشاء نظام إشعارات شامل لداشبورد INNO Courses باستخدام Firebase Cloud Messaging (FCM). يتيح هذا النظام للإدمن إرسال إشعارات للطلاب وإدارة نظام الإشعارات بشكل كامل.

## الملفات المُنشأة

### 1. ملفات الإعدادات
- `src/config/firebase.config.ts` - إعدادات Firebase ومفاتيح VAPID
- `src/services/firebase.ts` - تهيئة خدمات Firebase

### 2. ملفات الخدمات
- `src/services/notificationService.ts` - الخدمة الرئيسية للإشعارات
- `public/firebase-messaging-sw.js` - Service Worker للتعامل مع الإشعارات في الخلفية

### 3. مكونات React
- `src/components/NotificationManager.tsx` - مكون إدارة الإشعارات للطلاب
- `src/components/AdminNotificationPanel.tsx` - واجهة الإدمن لإرسال الإشعارات
- `src/pages/Notifications.tsx` - صفحة إدارة الإشعارات الكاملة

### 4. التكامل
- تم تحديث `src/App.tsx` لدمج نظام الإشعارات
- تم تحديث `src/utils/constants.ts` لإضافة رابط الإشعارات
- تم تحديث `src/components/Layout/Sidebar.tsx` لإضافة أيقونة الإشعارات

## خطوات الإعداد

### الخطوة 1: إعداد Firebase Project

1. اذهب إلى [Firebase Console](https://console.firebase.google.com)
2. أنشئ مشروع جديد أو اختر مشروع موجود
3. فعّل Cloud Messaging في المشروع

### الخطوة 2: الحصول على مفاتيح Firebase

1. **Firebase Config:**
   - اذهب إلى Project Settings → General
   - في قسم "Your apps"، اضغط على أيقونة الويب </>
   - سجل التطبيق وانسخ كائن الإعدادات

2. **VAPID Key:**
   - اذهب إلى Project Settings → Cloud Messaging
   - تحت "Web configuration"، ابحث عن "Web Push certificates"
   - اضغط على "Generate key pair" وانسخ المفتاح

### الخطوة 3: تحديث ملف الإعدادات

افتح `src/config/firebase.config.ts` واستبدل القيم المبدئية:

```typescript
export const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID" // اختياري
}

export const vapidKey = "YOUR_ACTUAL_VAPID_KEY"
```

### الخطوة 4: تحديث Service Worker

افتح `public/firebase-messaging-sw.js` واستبدل إعدادات Firebase:

```javascript
firebase.initializeApp({
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
});
```

## كيفية الاستخدام

### للإدمن (إرسال الإشعارات)

1. **الوصول لصفحة الإشعارات:**
   - اذهب إلى `/notifications` في الداشبورد
   - أو اضغط على "الإشعارات" في الشريط الجانبي

2. **إرسال إشعار جديد:**
   - اختر نوع الإشعار (جميع الطلاب، دورة محددة، طالب محدد)
   - اكتب عنوان الإشعار ومحتواه
   - أضف صورة أو رابط اختياري
   - اضغط "معاينة الإشعار" للتأكد من المحتوى
   - اضغط "إرسال الإشعار" لإرساله

3. **مراقبة الإحصائيات:**
   - تبويب "الإحصائيات" يعرض معدلات التسليم والفتح
   - تبويب "سجل الإرسال" يعرض تاريخ الإشعارات المرسلة

### للطلاب (استلام الإشعارات)

1. **تفعيل الإشعارات:**
   - عند تسجيل الدخول، سيظهر زر "تفعيل الإشعارات"
   - اضغط على الزر واسمح بالإشعارات في المتصفح

2. **استلام الإشعارات:**
   - الإشعارات ستظهر في المتصفح حتى لو كان التطبيق مغلق
   - عند فتح التطبيق، ستظهر الإشعارات في واجهة المستخدم

## الميزات المتاحة

### للإدمن
- ✅ إرسال إشعارات لجميع الطلاب
- ✅ إرسال إشعارات لطلاب دورة معينة
- ✅ إرسال إشعارات لطالب محدد
- ✅ معاينة الإشعار قبل الإرسال
- ✅ جدولة الإشعارات للإرسال لاحقاً
- ✅ سجل الإشعارات المرسلة
- ✅ إحصائيات التسليم والفتح
- ✅ إعدادات الإشعارات التلقائية

### للطلاب
- ✅ تفعيل/إلغاء تفعيل الإشعارات
- ✅ استلام الإشعارات في المقدمة والخلفية
- ✅ عرض الإشعارات في واجهة المستخدم
- ✅ تمييز الإشعارات كمقروءة
- ✅ حذف الإشعارات

## التكامل مع Backend

### API Endpoints المطلوبة

1. **حفظ رمز FCM:**
   ```
   POST /api/save-fcm-token
   Body: {
     userId: string,
     fcmToken: string,
     timestamp: string,
     userAgent: string,
     platform: string
   }
   ```

2. **إرسال الإشعارات:**
   ```
   POST /api/send-notification
   Body: {
     type: 'general' | 'course' | 'student' | 'scheduled',
     notification: {
       title: string,
       body: string,
       image?: string,
       url?: string,
       data?: any
     },
     targetIds?: string[],
     scheduledAt?: Date
   }
   ```

### مثال على إرسال إشعار من Backend

```javascript
// استخدام Firebase Admin SDK
const admin = require('firebase-admin');

async function sendNotification(tokens, notification) {
  const message = {
    notification: {
      title: notification.title,
      body: notification.body,
      image: notification.image
    },
    data: notification.data || {},
    tokens: tokens // مصفوفة من رموز FCM
  };

  try {
    const response = await admin.messaging().sendMulticast(message);
    console.log('Successfully sent message:', response);
    return response;
  } catch (error) {
    console.log('Error sending message:', error);
    throw error;
  }
}
```

## استكشاف الأخطاء

### مشاكل شائعة وحلولها

1. **الإشعارات لا تظهر:**
   - تأكد من تحديث مفاتيح Firebase
   - تحقق من إذن الإشعارات في المتصفح
   - تأكد من تسجيل Service Worker

2. **خطأ في تسجيل Service Worker:**
   - تأكد من وجود الملف في `public/firebase-messaging-sw.js`
   - تحقق من صحة إعدادات Firebase في الملف

3. **فشل في الحصول على رمز FCM:**
   - تأكد من صحة VAPID Key
   - تحقق من إذن الإشعارات
   - تأكد من اتصال الإنترنت

4. **الإشعارات لا تعمل في الخلفية:**
   - تأكد من تسجيل Service Worker
   - تحقق من إعدادات المتصفح للإشعارات
   - تأكد من أن التطبيق يعمل على HTTPS

## ملاحظات مهمة

- **HTTPS مطلوب:** الإشعارات تعمل فقط على HTTPS (localhost مسموح للتطوير)
- **دعم المتصفحات:** يتطلب متصفحات حديثة تدعم Service Workers
- **iOS Safari:** يتطلب iOS 16.4+ لدعم الإشعارات
- **الأمان:** مفاتيح Firebase آمنة للعرض في الكود الأمامي

## الخطوات التالية

1. **ربط Backend:** إنشاء API endpoints لحفظ وإرسال الإشعارات
2. **تحسينات UI:** إضافة المزيد من التخصيصات للواجهة
3. **إحصائيات متقدمة:** إضافة مخططات وتحليلات مفصلة
4. **إشعارات تلقائية:** ربط الإشعارات بأحداث النظام (دورات جديدة، مدفوعات، إلخ)

## الدعم

إذا واجهت أي مشاكل أو لديك أسئلة حول نظام الإشعارات، يرجى مراجعة:
- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
- [Web Push Protocol](https://web.dev/push-notifications-overview/)
- ملفات الكود المُنشأة مع التعليقات المفصلة
