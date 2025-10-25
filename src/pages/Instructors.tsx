import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/UI/Card';
import Button from '@/components/UI/Button';
import PageHeader from '@/components/UI/PageHeader';
import { Plus, Search, GraduationCap, Mail, Phone, Edit, Trash2, Loader2, AlertCircle, UserPlus } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import InstructorForm from '@/components/InstructorForm';
import { Instructor, CreateInstructorData, UpdateInstructorData } from '@/types';

const Instructors: React.FC = () => {
  const { state, fetchInstructors, createInstructor, updateInstructor, deleteInstructor } = useApp();
  const { instructors, instructorsLoading, instructorsError } = state;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch instructors on component mount
  useEffect(() => {
    fetchInstructors();
  }, []);

  // Filter instructors based on search term
  const filteredInstructors = instructors.filter(instructor =>
    instructor && instructor.name && instructor.email && instructor.phone &&
    (instructor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
     instructor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
     instructor.phone.includes(searchTerm))
  );

  const handleCreateInstructor = async (data: CreateInstructorData) => {
    setIsSubmitting(true);
    const success = await createInstructor(data);
    setIsSubmitting(false);
    return success;
  };

  const handleUpdateInstructor = async (data: UpdateInstructorData) => {
    if (!editingInstructor) return false;
    
    console.log('🚀 Starting to update instructor:', editingInstructor.id);
    console.log('🚀 Update data:', data);
    
    setIsSubmitting(true);
    const success = await updateInstructor(editingInstructor.id, data);
    console.log('✅ Update instructor result:', success);
    setIsSubmitting(false);
    return success;
  };

  const handleDeleteInstructor = async (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المدرب؟')) {
      await deleteInstructor(id);
    }
  };

  const handleEditInstructor = (instructor: Instructor) => {
    setEditingInstructor(instructor);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingInstructor(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
          title="إدارة المدربين"
          subtitle="إدارة جميع المدربين في المنصة"
          right={(
            <Button 
              variant="inno"
              className="transition-all duration-300 animate-fade-in-up" 
              onClick={() => setIsFormOpen(true)}
              style={{ animationDelay: '0.8s' }}
            >
              <UserPlus className="w-5 h-5" />
              <span className="text-lg font-bold leading-normal">إضافة مدرب جديد</span>
            </Button>
          )}
        >
          <div className="flex items-center gap-4 mt-4 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <GraduationCap className="w-4 h-4" />
              <span>{instructors.length} مدرب</span>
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
                placeholder="البحث في المدربين..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div className="text-sm text-gray-500 flex items-center">
              {filteredInstructors.length} من {instructors.length} مدرب
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {instructorsLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary-600" />
            <p className="text-gray-600">جاري تحميل المدربين...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {instructorsError && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 text-red-600">
              <AlertCircle className="w-5 h-5" />
              <div>
                <p className="font-medium">خطأ في تحميل المدربين</p>
                <p className="text-sm text-gray-600 mt-1">{instructorsError}</p>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => fetchInstructors()}
                  className="mt-3"
                >
                  إعادة المحاولة
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructors List */}
      {!instructorsLoading && !instructorsError && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInstructors.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد مدربين</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm ? 'لم يتم العثور على مدربين يطابقون البحث' : 'لم يتم إضافة أي مدربين بعد'}
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsFormOpen(true)}>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة أول مدرب
                </Button>
              )}
            </div>
          ) : (
            filteredInstructors.map((instructor) => (
              <Card key={instructor.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <GraduationCap className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{instructor.name}</h3>
                      {/* <p className="text-sm text-gray-600">مدرب</p> */}
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{instructor.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{instructor.phone}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      انضم في {formatDate(instructor.createdAt)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => handleEditInstructor(instructor)}
                    >
                      <Edit className="w-4 h-4 ml-1" />
                      تعديل
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleDeleteInstructor(instructor.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Instructor Form Modal */}
      <InstructorForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={editingInstructor ? 
          (data: CreateInstructorData | UpdateInstructorData) => handleUpdateInstructor(data as UpdateInstructorData) :
          (data: CreateInstructorData | UpdateInstructorData) => handleCreateInstructor(data as CreateInstructorData)
        }
        instructor={editingInstructor}
        isLoading={isSubmitting}
      />
      </div>
    </>
  );
};

export default Instructors;
