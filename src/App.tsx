import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from '@/contexts/AppContext';
import { ChatProvider } from '@/contexts/ChatContext';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import Layout from '@/components/Layout/Layout';
import Courses from '@/pages/Courses';
import Categories from '@/pages/Categories';
import Students from '@/pages/Students';
import PaymentsPage from '@/pages/Payments';
import Instructors from '@/pages/Instructors';
import ModulesPage from '@/pages/Modules';
import LessonsPage from '@/pages/Lessons';
import Settings from '@/pages/Settings';
import CyclesPage from '@/pages/Cycles';
import Chat from '@/pages/Chat';
// import NotificationsPage from '@/pages/Notifications';
import { NotificationManager } from '@/components/NotificationManager';
import { useApp } from '@/contexts/AppContext';
import { useEffect } from 'react';
import { setupNotifications } from '@/services/notificationService';

// مكون داخلي لإدارة الإشعارات
function AppContent() {
  const { state } = useApp();
  
  // إظهار نافذة طلب الإذن الأصلية للمتصفح بعد تسجيل الدخول
  useEffect(() => {
    if (state.isAuthenticated && state.user && !state.isLoading) {
      console.log('🔔 المستخدم مسجل دخول، طلب إذن الإشعارات من المتصفح...');
      
      // تأخير قصير لضمان تحميل الصفحة بالكامل
      setTimeout(async () => {
        try {
          // التحقق من حالة الإذن الحالية
          const currentPermission = Notification.permission;
          console.log('🔔 حالة الإذن الحالية:', currentPermission);
          
          // إذا لم يكن الإذن ممنوح، اطلبه
          if (currentPermission === 'default') {
            console.log('🚀 بدء طلب إذن الإشعارات من المتصفح...');
            
            // طلب إذن الإشعارات من المتصفح مباشرة
            const permission = await Notification.requestPermission();
            console.log('🔔 نتيجة طلب الإذن:', permission);
            
            if (permission === 'granted') {
              // إذا تم منح الإذن، قم بإعداد الإشعارات
              const userId = state.user?.id || 'admin-test-user';
              console.log('✅ تم منح الإذن، بدء إعداد الإشعارات...');
              
              const result = await setupNotifications(userId);
              console.log('📋 نتيجة إعداد الإشعارات:', result);
              
              if (result.success) {
                console.log('✅ تم تفعيل الإشعارات بنجاح!');
              } else {
                console.error('❌ فشل في إعداد الإشعارات:', result.error);
              }
            } else {
              console.log('⚠️ لم يتم منح إذن الإشعارات:', permission);
            }
          } else if (currentPermission === 'granted') {
            console.log('✅ الإذن ممنوح بالفعل، إعداد الإشعارات...');
            // إذا كان الإذن ممنوح بالفعل، قم بإعداد الإشعارات
            const userId = state.user?.id || 'admin-test-user';
            setupNotifications(userId).then(result => {
              console.log('📋 نتيجة إعداد الإشعارات:', result);
            });
          } else {
            console.log('⚠️ الإذن مرفوض:', currentPermission);
          }
        } catch (error) {
          console.error('❌ خطأ في طلب إذن الإشعارات:', error);
        }
      }, 1000);
    }
  }, [state.isAuthenticated, state.user, state.isLoading]);
  
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <ProtectedRoute>
        <Layout>
          <Routes>
            <Route path="/" element={<Courses />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/categories" element={<Categories />} />
            <Route path="/modules" element={<ModulesPage />} />
            <Route path="/lessons" element={<LessonsPage />} />
            <Route path="/students" element={<Students />} />
            <Route path="/cycles" element={<CyclesPage />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/instructors" element={<Instructors />} />
            <Route path="/settings" element={<Settings />} />
            {/* <Route path="/notifications" element={<NotificationsPage />} /> */}
          </Routes>
        </Layout>
        
        {/* مكون إدارة الإشعارات - يعمل في الخلفية */}
        {state.isAuthenticated && state.user && (
          <NotificationManager 
            userId={state.user.id || 'admin-test-user'} 
            onNotificationReceived={(notification) => {
              console.log('📨 تم استلام إشعار جديد:', notification);
            }}
          />
        )}
      </ProtectedRoute>
    </Router>
  );
}

function App() {
  return (
    <AppProvider>
      <ChatProvider>
        <AppContent />
      </ChatProvider>
    </AppProvider>
  );
}

export default App;
