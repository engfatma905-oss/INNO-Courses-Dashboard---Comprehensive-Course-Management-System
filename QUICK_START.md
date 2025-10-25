# دليل البدء السريع - نظام الإشعارات

## 🚀 البدء في 5 دقائق

### 1. إعداد Firebase (2 دقيقة)
1. اذهب إلى [Firebase Console](https://console.firebase.google.com)
2. أنشئ مشروع جديد أو اختر مشروع موجود
3. فعّل Cloud Messaging
4. اذهب إلى Project Settings → General → Your apps → Add app (Web)
5. انسخ إعدادات Firebase

### 2. الحصول على VAPID Key (1 دقيقة)
1. في Project Settings → Cloud Messaging
2. تحت "Web Push certificates" → Generate key pair
3. انسخ المفتاح المُولد

### 3. تحديث الملفات (2 دقيقة)

**في `src/config/firebase.config.ts`:**
```typescript
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456",
  measurementId: "G-XXXXXXXXXX"
}

export const vapidKey = "YOUR_VAPID_KEY_HERE"
```

**في `public/firebase-messaging-sw.js`:**
```javascript
firebase.initializeApp({
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
});
```

## ✅ تم! النظام جاهز للاستخدام

### للإدمن:
- اذهب إلى `/notifications` في الداشبورد
- أرسل إشعارات للطلاب
- راقب الإحصائيات

### للطلاب:
- عند تسجيل الدخول، اضغط "تفعيل الإشعارات"
- استلم الإشعارات في المتصفح والتطبيق

## 🔧 الخطوات التالية

1. **ربط Backend:** إنشاء API endpoints لحفظ وإرسال الإشعارات
2. **اختبار:** جرب إرسال إشعارات تجريبية
3. **تخصيص:** عدّل التصميم والمحتوى حسب احتياجاتك

## 📚 للمزيد من التفاصيل

راجع ملف `NOTIFICATIONS_SETUP.md` للدليل الكامل والمفصل.

## ⚠️ ملاحظات مهمة

- **HTTPS مطلوب** للإشعارات (localhost مسموح للتطوير)
- **تأكد من تحديث جميع المفاتيح** قبل الاستخدام
- **اختبر في متصفحات مختلفة** للتأكد من التوافق
