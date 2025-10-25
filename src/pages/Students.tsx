import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/UI/Card';
import Button from '@/components/UI/Button';
import PageHeader from '@/components/UI/PageHeader';
import { useApp } from '@/contexts/AppContext';
import { useChat } from '@/contexts/ChatContext';
import { Search, Users, Phone, Calendar, X, UserPlus, MessageCircle } from 'lucide-react';
import { api } from '@/services/api';

const Students: React.FC = () => {
  const { state, fetchStudents, fetchStudentById } = useApp() as any;
  const { students = [], studentsLoading = false } = state || {};
  const { addConversation, refreshConversations } = useChat();
  const [search, setSearch] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s: any) =>
      (s.name || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.phone || '').toLowerCase().includes(q)
    );
  }, [students, search]);

  const handleViewDetails = async (id: string) => {
    const res = await fetchStudentById(id);
    if (res) {
      setSelectedStudent(res);
      setShowDetails(true);
    }
  };

  const handleStartChat = async (studentId: string) => {
    try {
      console.log('Starting chat with student:', studentId);
      const response = await api.chat.createConversation({ studentId });
      
      console.log('Full conversation response:', response);
      
      if (response.success) {
        // التحقق من وجود المحادثة في الاستجابة
        const conversation = response.data || response.conversation;
        if (conversation && conversation.id) {
          console.log('Adding conversation to context:', conversation.id);
          
          // إضافة المحادثة إلى Context فوراً
          addConversation(conversation);
          
          // تحديث قائمة المحادثات من API
          await refreshConversations();
          
          console.log('Navigating to conversation:', conversation.id);
          window.location.href = `/chat?conversationId=${conversation.id}`;
        } else {
          console.error('No conversation ID found in response:', response);
          alert('فشل في الحصول على معرف المحادثة');
        }
      } else {
        console.error('Failed to create conversation:', response);
        alert('فشل في إنشاء المحادثة');
      }
    } catch (error) {
      console.error('Error creating conversation:', error);
      alert('حدث خطأ أثناء إنشاء المحادثة');
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes pulse {
            0%, 100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.05);
            }
          }
          
          .animate-fade-in-up {
            animation: fadeInUp 0.6s ease-out both;
          }
          
          .animate-pulse-slow {
            animation: pulse 2s ease-in-out infinite;
          }
        `
      }} />
      
      <div className="space-y-8 p-6">
        {/* Page Header */}
        <PageHeader
          title="إدارة الطلاب"
          subtitle="إدارة جميع الطلاب المسجلين في المنصة"
          right={(
            <Button 
              variant="inno"
              className="transition-all duration-300 animate-fade-in-up" 
              style={{ animationDelay: '0.8s' }}
            >
              <UserPlus className="w-5 h-5" />
              <span className="text-lg font-bold leading-normal">إضافة طالب جديد</span>
            </Button>
          )}
        >
          <div className="flex items-center gap-4 mt-4 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <Users className="w-4 h-4" />
              <span>{students.length} طالب</span>
            </div>
          </div>
        </PageHeader>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="البحث في الطلاب..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pr-10 pl-4 py-3 border-2 border-blue-100 rounded-xl bg-blue-50 transition-all duration-300 focus:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:border-blue-400"
              />
            </div>
            {/* Filters placeholder */}
          </div>
        </CardContent>
      </Card>

      {/* Students List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {studentsLoading && (
          <Card className="p-8 text-center border-blue-200">
            <div className="text-blue-700">جارِ التحميل...</div>
          </Card>
        )}
        {!studentsLoading && filtered.map((student: any) => (
          <Card key={student.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{student.name}</h3>
                  <p className="text-sm text-gray-600">{student.email}</p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{student.phone || 'غير متوفر'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>انضم في {new Date(student.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => handleViewDetails(student.id)}>
                  عرض التفاصيل
                </Button>
                <button 
                  onClick={() => handleStartChat(student.id)}
                  className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 transition-all duration-200 group"
                  title="بدء محادثة مع الطالب"
                >
                  <MessageCircle size={16} className="group-hover:scale-110 transition-transform duration-200" />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!studentsLoading && filtered.length === 0 && (
          <Card className="p-10 text-center border-blue-200">
            <div className="text-blue-700 font-semibold mb-2">لا توجد نتائج</div>
            <div className="text-gray-500">لم يتم العثور على طلاب يطابقون البحث.</div>
          </Card>
        )}
      </div>

      {showDetails && selectedStudent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
              <div className="p-6" style={{ background: 'linear-gradient(85.19deg, #FFFFFF 0.93%, #B3CFFF 99.84%)' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold mb-1 text-gray-800">تفاصيل الطالب</h2>
                    <p className="text-gray-500">عرض بيانات الطالب المختار</p>
                  </div>
                  <button className="p-2 rounded-xl hover:bg-white/50 transition" onClick={() => setShowDetails(false)}>
                    <X className="w-6 h-6 text-gray-700" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-7 h-7 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-gray-800">{selectedStudent.name}</div>
                    <div className="text-sm text-gray-500">{selectedStudent.email}</div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-white border border-blue-200 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">رقم الهاتف</div>
                    <div className="text-gray-800">{selectedStudent.phone || 'غير متوفر'}</div>
                  </div>
                  <div className="p-4 bg-white border border-blue-200 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">تاريخ الإنشاء</div>
                    <div className="text-gray-800">{new Date(selectedStudent.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  </div>
                </div>
                {selectedStudent.progress && (
                  <div className="p-4 bg-white border border-blue-200 rounded-xl">
                    <div className="text-sm font-semibold mb-2 text-gray-800">التقدم</div>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <span>إجمالي الكورسات: {selectedStudent.progress.totalCourses}</span>
                      <span>مكتمل: {selectedStudent.progress.completedCourses?.length || 0}</span>
                      <span>جارٍ: {selectedStudent.progress.ongoingCourses?.length || 0}</span>
                      <span>لم يبدأ: {selectedStudent.progress.notStartedCourses?.length || 0}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
};

export default Students;
