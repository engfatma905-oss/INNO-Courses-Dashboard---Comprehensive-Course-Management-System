import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Course, CourseModule, ModuleFormData } from '@/types';
import Button from '@/components/UI/Button';
import { Card } from '@/components/UI/Card';
import PageHeader from '@/components/UI/PageHeader';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { Plus, Edit, Trash2, BookOpen, Loader2, Hash } from 'lucide-react';

const ModulesPage: React.FC = () => {
  const { state, fetchCourses, fetchCourseById, getModuleById, createModule, updateModule, deleteModule } = useApp();
  const { courses, coursesLoading } = state;

  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [form, setForm] = useState<ModuleFormData>({ title_en: '', title_ar: '', order: 1, courseId: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteModuleId, setDeleteModuleId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (courses.length === 0) fetchCourses();
  }, [fetchCourses, courses.length]);

  const refreshModules = useCallback(async (courseId: string) => {
    try {
      const course = await fetchCourseById(courseId);
      setModules(course?.modules || []);
    } catch (e) {
      console.error('Failed to refresh modules by courseId:', e);
      setModules([]);
    }
  }, [fetchCourseById]);

  useEffect(() => {
    if (!selectedCourseId) {
      setModules([]);
      return;
    }
    setForm(prev => ({ ...prev, courseId: selectedCourseId }));
    refreshModules(selectedCourseId);
  }, [selectedCourseId, refreshModules]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.courseId) return;
    
    setIsSubmitting(true);
    try {
      if (editingId) {
        const updated = await updateModule(editingId, form);
        if (updated) setEditingId(null);
      } else {
        await createModule(form);
      }
      if (selectedCourseId) await refreshModules(selectedCourseId);
      setForm({ title_en: '', title_ar: '', order: 1, courseId: selectedCourseId });
    } catch (error) {
      console.error('Error submitting module:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = async (id: string) => {
    const m = await getModuleById(id);
    if (!m) return;
    setEditingId(id);
    setForm({ title_en: m.title_en, title_ar: m.title_ar, order: m.order, courseId: m.courseId });
  };

  const handleDelete = (id: string) => {
    setDeleteModuleId(id);
  };

  const confirmDelete = async () => {
    if (!deleteModuleId) return;
    
    setIsDeleting(true);
    try {
      const success = await deleteModule(deleteModuleId);
      if (success) {
        setDeleteModuleId(null);
        if (selectedCourseId) await refreshModules(selectedCourseId);
      } else {
        console.error('Failed to delete module');
      }
    } catch (error) {
      console.error('Error deleting module:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ title_en: '', title_ar: '', order: 1, courseId: selectedCourseId });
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
                {/* Page Header */}
        <PageHeader
          title="إدارة الوحدات"
          subtitle="إدارة وحدات الكورسات والمحتوى التعليمي"
        >
          <div className="flex items-center gap-4 mt-4 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <BookOpen className="w-4 h-4" />
              <span>{modules.length} وحدة</span>
            </div>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <Hash className="w-4 h-4" />
              <span>{courses.length} كورس</span>
            </div>
          </div>
        </PageHeader>

      {/* Course Selection */}
      <Card className="p-6">
        <div className="space-y-4">
          <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
            اختر الكورس
          </label>
          <select
            className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 appearance-none cursor-pointer bg-blue-50 focus:bg-white"
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            disabled={coursesLoading}
          >
            <option value="">اختر كورس</option>
            {courses.map((c: Course) => (
              <option key={c.id} value={c.id}>{c.title_ar || c.title_en}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Loading State */}
      {coursesLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">جاري تحميل الكورسات...</span>
        </div>
      ) : selectedCourseId ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Module Form */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                    {editingId ? 'تعديل الوحدة' : 'إضافة وحدة جديدة'}
                  </h3>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                      العنوان بالعربية
                    </label>
                    <input 
                      className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                      placeholder="أدخل العنوان بالعربية" 
                      value={form.title_ar} 
                      onChange={e => setForm({...form, title_ar: e.target.value})} 
                      required 
                      disabled={isSubmitting}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                      العنوان بالإنجليزية
                    </label>
                    <input 
                      className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                      placeholder="Enter English title" 
                      value={form.title_en} 
                      onChange={e => setForm({...form, title_en: e.target.value})} 
                      required 
                      disabled={isSubmitting}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                      الترتيب
                    </label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                      placeholder="الترتيب" 
                      value={form.order} 
                      onChange={e => setForm({...form, order: Number(e.target.value)})} 
                      required 
                      disabled={isSubmitting}
                    />
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                          جاري الحفظ...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Plus className="w-5 h-5" />
                          {editingId ? 'تحديث الوحدة' : 'إضافة الوحدة'}
                        </div>
                      )}
                    </Button>
                    
                    {editingId && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full px-6 py-3 border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-all duration-300 disabled:opacity-50"
                        onClick={handleCancelEdit}
                        disabled={isSubmitting}
                      >
                        إلغاء
                      </Button>
                    )}
                  </div>
                </form>
              </div>
            </Card>
          </div>

          {/* Modules List */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="space-y-4">
                <h3 className="text-xl font-bold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  وحدات الكورس ({modules.length})
                </h3>
                
                {modules.length > 0 ? (
                  <div className="space-y-3">
                    {modules.map((m) => (
                      <div key={m.id} className="flex items-center justify-between p-4 bg-white border border-blue-200 rounded-lg hover:shadow-md transition-shadow duration-300">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-lg" style={{ color: '#175CD3' }}>
                              #{m.order} {m.title_ar || m.title_en}
                            </div>
                            <div className="text-sm" style={{ color: '#797979' }}>
                              {m.lessons?.length || 0} درس
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="px-4 py-2 border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-all duration-300"
                            onClick={() => startEdit(m.id)}
                            disabled={isSubmitting}
                          >
                            <Edit className="w-4 h-4" />
                            تعديل
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="px-4 py-2 border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-all duration-300"
                            onClick={() => handleDelete(m.id)}
                            disabled={isSubmitting}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد وحدات</h3>
                    <p className="text-gray-600">ابدأ بإضافة وحدة جديدة لهذا الكورس</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="p-12">
          <div className="text-center">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">اختر كورس أولاً</h3>
            <p className="text-gray-600">يرجى اختيار كورس لعرض وإدارة وحداته</p>
          </div>
        </Card>
      )}
      </div>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!deleteModuleId}
        onClose={() => setDeleteModuleId(null)}
        onConfirm={confirmDelete}
        title="حذف الوحدة"
        message="هل أنت متأكد من حذف هذه الوحدة؟ سيتم حذف جميع الدروس المرتبطة بها أيضاً."
        confirmText="حذف"
        cancelText="إلغاء"
        isLoading={isDeleting}
        variant="danger"
      />
    </>
  );
};

export default ModulesPage;

