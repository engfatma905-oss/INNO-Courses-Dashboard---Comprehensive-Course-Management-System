// /**
//  * صفحة إدارة الإشعارات للإدمن
//  * 
//  * هذه الصفحة تحتوي على:
//  * 1. واجهة إرسال الإشعارات للطلاب
//  * 2. سجل الإشعارات المرسلة
//  * 3. إحصائيات الإشعارات
//  * 4. إعدادات الإشعارات
//  */

// import React, { useState, useEffect } from 'react'
// import { Card, CardHeader, CardTitle, CardContent } from '@/components/UI/Card'
// import { AdminNotificationPanel } from '@/components/AdminNotificationPanel'
// import { NotificationManager } from '@/components/NotificationManager'
// import { useApp } from '@/contexts/AppContext'
// import { Bell, Send, History, BarChart3, Settings } from 'lucide-react'

// const NotificationsPage: React.FC = () => {
//   const { state } = useApp()
//   const [activeTab, setActiveTab] = useState<'send' | 'history' | 'stats' | 'settings'>('send')

//   // إحصائيات وهمية - استبدل هذه بـ API حقيقي
//   const [stats, setStats] = useState({
//     totalSent: 0,
//     totalDelivered: 0,
//     totalOpened: 0,
//     deliveryRate: 0,
//     openRate: 0
//   })

//   useEffect(() => {
//     // محاكاة تحميل الإحصائيات
//     setStats({
//       totalSent: 156,
//       totalDelivered: 142,
//       totalOpened: 89,
//       deliveryRate: 91.0,
//       openRate: 62.7
//     })
//   }, [])

//   const tabs = [
//     { id: 'send', label: 'إرسال إشعارات', icon: Send },
//     { id: 'history', label: 'سجل الإرسال', icon: History },
//     { id: 'stats', label: 'الإحصائيات', icon: BarChart3 },
//     { id: 'settings', label: 'إعدادات الإشعارات', icon: Settings }
//   ]

//   return (
//     <div className="space-y-6">
//       {/* عنوان الصفحة */}
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
//             <Bell className="w-6 h-6 text-blue-600" />
//             إدارة الإشعارات
//           </h1>
//           <p className="text-gray-600 mt-1">
//             أرسل إشعارات للطلاب وإدارة نظام الإشعارات
//           </p>
//         </div>
//       </div>

//       {/* تبويبات التنقل */}
//       <div className="border-b border-gray-200">
//         <nav className="-mb-px flex space-x-8">
//           {tabs.map((tab) => {
//             const Icon = tab.icon
//             return (
//               <button
//                 key={tab.id}
//                 onClick={() => setActiveTab(tab.id as any)}
//                 className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
//                   activeTab === tab.id
//                     ? 'border-blue-500 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                 }`}
//               >
//                 <Icon className="w-4 h-4" />
//                 {tab.label}
//               </button>
//             )
//           })}
//         </nav>
//       </div>

//       {/* محتوى التبويبات */}
//       <div className="mt-6">
//         {activeTab === 'send' && (
//           <div>
//             <AdminNotificationPanel />
//           </div>
//         )}

//         {activeTab === 'history' && (
//           <div className="space-y-6">
//             <Card>
//               <CardHeader>
//                 <CardTitle>سجل الإشعارات المرسلة</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-4">
//                   {/* مثال على سجل الإشعارات */}
//                   {[
//                     {
//                       id: '1',
//                       title: 'دورة جديدة متاحة!',
//                       body: 'تم إضافة دورة React المتقدمة إلى المنصة',
//                       sentAt: new Date('2024-01-15T10:30:00'),
//                       recipients: 45,
//                       delivered: 42,
//                       opened: 28,
//                       status: 'completed'
//                     },
//                     {
//                       id: '2',
//                       title: 'تذكير بالدفع',
//                       body: 'يرجى إتمام عملية الدفع للدورة المسجلة',
//                       sentAt: new Date('2024-01-14T14:20:00'),
//                       recipients: 12,
//                       delivered: 11,
//                       opened: 7,
//                       status: 'completed'
//                     },
//                     {
//                       id: '3',
//                       title: 'اختبار جديد',
//                       body: 'تم إضافة اختبار جديد لدورة JavaScript',
//                       sentAt: new Date('2024-01-13T09:15:00'),
//                       recipients: 78,
//                       delivered: 75,
//                       opened: 52,
//                       status: 'completed'
//                     }
//                   ].map((notification) => (
//                     <div key={notification.id} className="p-4 border border-gray-200 rounded-lg">
//                       <div className="flex items-start justify-between">
//                         <div className="flex-1">
//                           <h4 className="font-medium text-gray-900">{notification.title}</h4>
//                           <p className="text-sm text-gray-600 mt-1">{notification.body}</p>
//                           <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
//                             <span>الوقت: {notification.sentAt.toLocaleString('ar-SA')}</span>
//                             <span>المستهدفون: {notification.recipients}</span>
//                             <span>تم التسليم: {notification.delivered}</span>
//                             <span>تم الفتح: {notification.opened}</span>
//                           </div>
//                         </div>
//                         <div className="flex items-center gap-2">
//                           <span className={`px-2 py-1 text-xs rounded-full ${
//                             notification.status === 'completed' 
//                               ? 'bg-green-100 text-green-800' 
//                               : 'bg-yellow-100 text-yellow-800'
//                           }`}>
//                             {notification.status === 'completed' ? 'مكتمل' : 'قيد الإرسال'}
//                           </span>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         )}

//         {activeTab === 'stats' && (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//             {/* بطاقات الإحصائيات */}
//             <Card>
//               <CardContent className="p-6">
//                 <div className="flex items-center">
//                   <div className="flex-1">
//                     <p className="text-sm font-medium text-gray-600">إجمالي المرسل</p>
//                     <p className="text-2xl font-bold text-gray-900">{stats.totalSent}</p>
//                   </div>
//                   <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
//                     <Send className="w-4 h-4 text-blue-600" />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card>
//               <CardContent className="p-6">
//                 <div className="flex items-center">
//                   <div className="flex-1">
//                     <p className="text-sm font-medium text-gray-600">تم التسليم</p>
//                     <p className="text-2xl font-bold text-gray-900">{stats.totalDelivered}</p>
//                   </div>
//                   <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
//                     <Bell className="w-4 h-4 text-green-600" />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card>
//               <CardContent className="p-6">
//                 <div className="flex items-center">
//                   <div className="flex-1">
//                     <p className="text-sm font-medium text-gray-600">تم الفتح</p>
//                     <p className="text-2xl font-bold text-gray-900">{stats.totalOpened}</p>
//                   </div>
//                   <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
//                     <BarChart3 className="w-4 h-4 text-purple-600" />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card>
//               <CardContent className="p-6">
//                 <div className="flex items-center">
//                   <div className="flex-1">
//                     <p className="text-sm font-medium text-gray-600">معدل التسليم</p>
//                     <p className="text-2xl font-bold text-gray-900">{stats.deliveryRate}%</p>
//                   </div>
//                   <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
//                     <BarChart3 className="w-4 h-4 text-orange-600" />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* مخطط الإحصائيات */}
//             <Card className="md:col-span-2 lg:col-span-4">
//               <CardHeader>
//                 <CardTitle>إحصائيات الإشعارات</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
//                   <p className="text-gray-500">مخطط الإحصائيات سيتم إضافته هنا</p>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         )}

//         {activeTab === 'settings' && (
//           <div className="space-y-6">
//             <Card>
//               <CardHeader>
//                 <CardTitle>إعدادات الإشعارات العامة</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <h4 className="font-medium text-gray-900">تفعيل الإشعارات التلقائية</h4>
//                     <p className="text-sm text-gray-600">إرسال إشعارات تلقائية عند إضافة دورات جديدة</p>
//                   </div>
//                   <label className="relative inline-flex items-center cursor-pointer">
//                     <input type="checkbox" className="sr-only peer" defaultChecked />
//                     <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
//                   </label>
//                 </div>

//                 <div className="flex items-center justify-between">
//                   <div>
//                     <h4 className="font-medium text-gray-900">إشعارات الدفع</h4>
//                     <p className="text-sm text-gray-600">إرسال تذكيرات للطلاب حول المدفوعات المستحقة</p>
//                   </div>
//                   <label className="relative inline-flex items-center cursor-pointer">
//                     <input type="checkbox" className="sr-only peer" defaultChecked />
//                     <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
//                   </label>
//                 </div>

//                 <div className="flex items-center justify-between">
//                   <div>
//                     <h4 className="font-medium text-gray-900">إشعارات الاختبارات</h4>
//                     <p className="text-sm text-gray-600">إرسال إشعارات عند إضافة اختبارات جديدة</p>
//                   </div>
//                   <label className="relative inline-flex items-center cursor-pointer">
//                     <input type="checkbox" className="sr-only peer" />
//                     <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
//                   </label>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card>
//               <CardHeader>
//                 <CardTitle>إعدادات Firebase</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Project ID
//                     </label>
//                     <input
//                       type="text"
//                       className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                       placeholder="your-project-id"
//                       readOnly
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       VAPID Key
//                     </label>
//                     <input
//                       type="text"
//                       className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                       placeholder="your-vapid-key"
//                       readOnly
//                     />
//                   </div>
//                   <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
//                     <p className="text-sm text-yellow-800">
//                       <strong>ملاحظة:</strong> تأكد من تحديث مفاتيح Firebase في ملف الإعدادات قبل استخدام الإشعارات.
//                     </p>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         )}
//       </div>

//       {/* مكون إدارة الإشعارات للإدمن */}
//       {state.isAuthenticated && state.user && (
//         <NotificationManager 
//           userId={state.user.id}
//           onNotificationReceived={(notification) => {
//             console.log('📨 تم استلام إشعار جديد في صفحة الإشعارات:', notification)
//           }}
//         />
//       )}
//     </div>
//   )
// }

// export default NotificationsPage
