import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Course, CourseModule, Lesson, LessonFormData } from '@/types';
import Button from '@/components/UI/Button';
import { Card, CardContent } from '@/components/UI/Card';
import PageHeader from '@/components/UI/PageHeader';
import { Plus, Edit, Trash2, BookOpen, Loader2, Clock, Lock, Play } from 'lucide-react';

type SectionType = 'paragraph' | 'list';
interface SectionItem {
  title: string;
  type: SectionType;
  content: string | string[];
}

const LessonsPage: React.FC = () => {
  const { state, fetchCourses, fetchCourseById, getLessonsByModule, createLesson, updateLesson, getLessonById, deleteLesson } = useApp();
  const { courses, coursesLoading } = state;

  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [form, setForm] = useState<LessonFormData>({ title_en: '', title_ar: '', order: 0, duration: 60, isLocked: false, moduleId: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sectionsEn, setSectionsEn] = useState<SectionItem[]>([]);
  const [sectionsAr, setSectionsAr] = useState<SectionItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (courses.length === 0) fetchCourses();
  }, [fetchCourses, courses.length]);

  const refreshModules = useCallback(async (courseId: string) => {
    try {
      const course = await fetchCourseById(courseId);
      setModules(course?.modules || []);
    } catch (e) {
      console.error('Failed to refresh modules for lessons page:', e);
      setModules([]);
    }
  }, [fetchCourseById]);

  useEffect(() => {
    setSelectedModuleId('');
    setLessons([]);
    if (!selectedCourseId) {
      setModules([]);
      return;
    }
    refreshModules(selectedCourseId);
  }, [selectedCourseId, refreshModules]);

  useEffect(() => {
    if (!selectedModuleId) return;
    (async () => {
      const data = await getLessonsByModule(selectedModuleId);
      setLessons(data);
      setForm(prev => ({ ...prev, moduleId: selectedModuleId }));
    })();
  }, [selectedModuleId, getLessonsByModule]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.moduleId) return;
    
    setIsSubmitting(true);
    try {
      const serialize = (items: SectionItem[]) => {
        if (!items.length) return undefined;
        const normalized = items.map(s => ({
          title: s.title,
          type: s.type,
          content: s.type === 'list'
            ? (Array.isArray(s.content) ? s.content : (s.content ? String(s.content).split('\n').map(x=>x.trim()).filter(Boolean) : []))
            : (Array.isArray(s.content) ? s.content.join('\n') : (s.content || ''))
        }));
        return JSON.stringify({ sections: normalized });
      };

      const payload: LessonFormData = {
        ...form,
        content_en: serialize(sectionsEn),
        content_ar: serialize(sectionsAr)
      };

      if (editingId) {
        const updated = await updateLesson(editingId, payload);
        if (updated) {
          setLessons(prev => prev.map(l => (l.id === updated.id ? updated : l)));
          setEditingId(null);
        }
      } else {
        const created = await createLesson(payload);
        if (created) setLessons(prev => [...prev, created]);
      }
      setForm({ title_en: '', title_ar: '', order: 0, duration: 60, isLocked: false, moduleId: selectedModuleId });
      setSectionsEn([]);
      setSectionsAr([]);
    } catch (error) {
      console.error('Error submitting lesson:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = async (id: string) => {
    const l = await getLessonById(id);
    if (!l) return;
    setEditingId(id);
    setForm({
      title_en: l.title_en,
      title_ar: l.title_ar,
      content_en: l.content_en,
      content_ar: l.content_ar,
      videoUrl: l.videoUrl,
      order: l.order,
      duration: l.duration,
      isLocked: l.isLocked,
      moduleId: l.moduleId
    });
    const parseSections = (json?: string): SectionItem[] => {
      if (!json) return [];
      try {
        const parsed = JSON.parse(json);
        const arr = Array.isArray(parsed.sections) ? parsed.sections : [];
        return arr.map((s: any) => ({
          title: String(s.title || ''),
          type: (s.type === 'list' || s.type === 'paragraph') ? s.type : 'paragraph',
          content: s.type === 'list' ? (Array.isArray(s.content) ? s.content : []) : String(s.content || '')
        }));
      } catch {
        return [];
      }
    };
    setSectionsEn(parseSections(l.content_en));
    setSectionsAr(parseSections(l.content_ar));
  };

  const handleDelete = async (id: string) => {
    if (!confirm('حذف هذا الدرس؟')) return;
    setIsSubmitting(true);
    try {
      const ok = await deleteLesson(id);
      if (ok) setLessons(prev => prev.filter(l => l.id !== id));
    } catch (error) {
      console.error('Error deleting lesson:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ title_en: '', title_ar: '', order: 0, duration: 60, isLocked: false, moduleId: selectedModuleId });
    setSectionsEn([]);
    setSectionsAr([]);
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
          title="إدارة الدروس"
          subtitle="إدارة الدروس ضمن وحدات الكورسات"
        >
          <div className="flex items-center gap-4 mt-4 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <Play className="w-4 h-4" />
              <span>{lessons.length} درس</span>
            </div>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <BookOpen className="w-4 h-4" />
              <span>{modules.length} وحدة</span>
            </div>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <Clock className="w-4 h-4" />
              <span>{courses.length} كورس</span>
            </div>
          </div>
        </PageHeader>

      {/* Course and Module Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="space-y-4">
            <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
              اختر الكورس
            </label>
            <select 
              className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 appearance-none cursor-pointer bg-blue-50 focus:bg-white" 
              value={selectedCourseId} 
              onChange={e => setSelectedCourseId(e.target.value)}
              disabled={coursesLoading}
            >
              <option value="">اختر كورس</option>
              {courses.map((c: Course) => (
                <option key={c.id} value={c.id}>{c.title_ar || c.title_en}</option>
              ))}
            </select>
          </div>
        </Card>

        <Card className="p-6">
          <div className="space-y-4">
            <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
              اختر الوحدة
            </label>
            <select 
              className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 appearance-none cursor-pointer bg-blue-50 focus:bg-white" 
              value={selectedModuleId} 
              onChange={e => setSelectedModuleId(e.target.value)} 
              disabled={!modules.length}
            >
              <option value="">اختر وحدة</option>
              {modules.map((m: CourseModule) => (
                <option key={m.id} value={m.id}>{m.order}. {m.title_ar || m.title_en}</option>
              ))}
            </select>
          </div>
        </Card>
      </div>

      {/* Loading State */}
      {coursesLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">جاري تحميل الكورسات...</span>
        </div>
      ) : selectedModuleId ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lesson Form */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                    {editingId ? 'تعديل الدرس' : 'إضافة درس جديد'}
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
                      رابط الفيديو (اختياري)
                    </label>
                    <input 
                      className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                      placeholder="رابط الفيديو" 
                      value={form.videoUrl || ''} 
                      onChange={e => setForm({...form, videoUrl: e.target.value})} 
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Content Sections */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                        المحتوى
                      </h4>
                      <Button 
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSectionsAr(prev => [...prev, { title: '', type: 'paragraph', content: '' }]);
                          setSectionsEn(prev => [...prev, { title: '', type: 'paragraph', content: '' }]);
                        }}
                        disabled={isSubmitting}
                        className="px-3 py-2 border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-all duration-300"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        إضافة قسم
                      </Button>
                    </div>
                    
                    {sectionsAr.map((s, idx) => (
                      <div key={idx} className="p-4 border border-blue-200 rounded-lg space-y-3 bg-white">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                              عنوان القسم (عربي)
                            </label>
                            <input 
                              className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                              placeholder="عنوان القسم" 
                              value={s.title} 
                              onChange={e => {
                                const copy = [...sectionsAr];
                                copy[idx] = { ...copy[idx], title: e.target.value };
                                setSectionsAr(copy);
                              }} 
                              disabled={isSubmitting}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                              Section Title (English)
                            </label>
                            <input 
                              className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                              placeholder="Section Title" 
                              value={sectionsEn[idx]?.title || ''} 
                              onChange={e => {
                                const copy = [...sectionsEn];
                                copy[idx] = { ...copy[idx], title: e.target.value };
                                setSectionsEn(copy);
                              }} 
                              disabled={isSubmitting}
                            />
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                            نوع المحتوى
                          </label>
                          <select 
                            className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                            value={s.type} 
                            onChange={e => {
                              const t = e.target.value as SectionType;
                              const copyAr = [...sectionsAr];
                              const copyEn = [...sectionsEn];
                              copyAr[idx] = { ...copyAr[idx], type: t, content: t === 'list' ? [''] : '' };
                              copyEn[idx] = { ...copyEn[idx], type: t, content: t === 'list' ? [''] : '' };
                              setSectionsAr(copyAr);
                              setSectionsEn(copyEn);
                            }}
                            disabled={isSubmitting}
                          >
                            <option value="paragraph">نص</option>
                            <option value="list">قائمة</option>
                          </select>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                              المحتوى (عربي)
                            </label>
                            {s.type === 'paragraph' ? (
                              <textarea 
                                className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white resize-none" 
                                placeholder="المحتوى" 
                                rows={3}
                                value={typeof s.content === 'string' ? s.content : ''} 
                                onChange={e => {
                                  const copy = [...sectionsAr];
                                  copy[idx] = { ...copy[idx], content: e.target.value };
                                  setSectionsAr(copy);
                                }} 
                                disabled={isSubmitting}
                              />
                            ) : (
                              <div className="space-y-2">
                                {(Array.isArray(s.content) ? s.content : ['']).map((item, itemIdx) => (
                                  <div key={itemIdx} className="flex gap-2">
                                    <input 
                                      className="flex-1 px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                                      placeholder={`عنصر ${itemIdx+1}`} 
                                      value={item} 
                                      onChange={e => {
                                        const copy = [...sectionsAr];
                                        const arr = Array.isArray(copy[idx].content) ? [...(copy[idx].content as string[])] : [];
                                        arr[itemIdx] = e.target.value;
                                        copy[idx] = { ...copy[idx], content: arr };
                                        setSectionsAr(copy);
                                      }} 
                                      disabled={isSubmitting}
                                    />
                                    <Button 
                                      type="button" 
                                      size="sm" 
                                      variant="outline"
                                      className="px-3 py-2 border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-all duration-300"
                                      onClick={() => {
                                        const copy = [...sectionsAr];
                                        const arr = Array.isArray(copy[idx].content) ? [...(copy[idx].content as string[])] : [];
                                        arr.splice(itemIdx,1);
                                        copy[idx] = { ...copy[idx], content: arr.length ? arr : [''] };
                                        setSectionsAr(copy);
                                      }}
                                      disabled={isSubmitting}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ))}
                                <Button 
                                  type="button" 
                                  variant="outline" 
                                  size="sm"
                                  className="w-full px-3 py-2 border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-all duration-300"
                                  onClick={() => {
                                    const copy = [...sectionsAr];
                                    const arr = Array.isArray(copy[idx].content) ? [...(copy[idx].content as string[])] : [];
                                    arr.push('');
                                    copy[idx] = { ...copy[idx], content: arr };
                                    setSectionsAr(copy);
                                  }}
                                  disabled={isSubmitting}
                                >
                                  <Plus className="w-4 h-4 mr-1" />
                                  إضافة عنصر
                                </Button>
                              </div>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                              Content (English)
                            </label>
                            {sectionsEn[idx]?.type === 'paragraph' ? (
                              <textarea 
                                className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white resize-none" 
                                placeholder="Content" 
                                rows={3}
                                value={typeof sectionsEn[idx]?.content === 'string' ? sectionsEn[idx].content : ''} 
                                onChange={e => {
                                  const copy = [...sectionsEn];
                                  copy[idx] = { ...copy[idx], content: e.target.value };
                                  setSectionsEn(copy);
                                }} 
                                disabled={isSubmitting}
                              />
                            ) : (
                              <div className="space-y-2">
                                {(Array.isArray(sectionsEn[idx]?.content) ? sectionsEn[idx].content : ['']).map((item, itemIdx) => (
                                  <div key={itemIdx} className="flex gap-2">
                                    <input 
                                      className="flex-1 px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                                      placeholder={`Item ${itemIdx+1}`} 
                                      value={item} 
                                      onChange={e => {
                                        const copy = [...sectionsEn];
                                        const arr = Array.isArray(copy[idx].content) ? [...(copy[idx].content as string[])] : [];
                                        arr[itemIdx] = e.target.value;
                                        copy[idx] = { ...copy[idx], content: arr };
                                        setSectionsEn(copy);
                                      }} 
                                      disabled={isSubmitting}
                                    />
                                    <Button 
                                      type="button" 
                                      size="sm" 
                                      variant="outline"
                                      className="px-3 py-2 border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-all duration-300"
                                      onClick={() => {
                                        const copy = [...sectionsEn];
                                        const arr = Array.isArray(copy[idx].content) ? [...(copy[idx].content as string[])] : [];
                                        arr.splice(itemIdx,1);
                                        copy[idx] = { ...copy[idx], content: arr.length ? arr : [''] };
                                        setSectionsEn(copy);
                                      }}
                                      disabled={isSubmitting}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ))}
                                <Button 
                                  type="button" 
                                  variant="outline" 
                                  size="sm"
                                  className="w-full px-3 py-2 border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-all duration-300"
                                  onClick={() => {
                                    const copy = [...sectionsEn];
                                    const arr = Array.isArray(copy[idx].content) ? [...(copy[idx].content as string[])] : [];
                                    arr.push('');
                                    copy[idx] = { ...copy[idx], content: arr };
                                    setSectionsEn(copy);
                                  }}
                                  disabled={isSubmitting}
                                >
                                  <Plus className="w-4 h-4 mr-1" />
                                  Add Item
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex justify-end">
                          <Button 
                            type="button" 
                            size="sm" 
                            variant="outline"
                            className="px-4 py-2 border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-all duration-300"
                            onClick={() => {
                              setSectionsAr(prev => prev.filter((_,i) => i !== idx));
                              setSectionsEn(prev => prev.filter((_,i) => i !== idx));
                            }}
                            disabled={isSubmitting}
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            حذف القسم
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                        الترتيب
                      </label>
                      <input 
                        type="number" 
                        className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                        placeholder="الترتيب" 
                        value={form.order} 
                        onChange={e => setForm({...form, order: Number(e.target.value)})} 
                        required 
                        disabled={isSubmitting}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                        المدة (ثواني)
                      </label>
                      <input 
                        type="number" 
                        className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white" 
                        placeholder="المدة" 
                        value={form.duration || 0} 
                        onChange={e => setForm({...form, duration: Number(e.target.value)})} 
                        disabled={isSubmitting}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                        الحالة
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={!!form.isLocked} 
                          onChange={e => setForm({...form, isLocked: e.target.checked})} 
                          disabled={isSubmitting}
                          className="w-4 h-4 text-blue-600 bg-white border-blue-300 rounded focus:ring-blue-500 focus:ring-2"
                        />
                        <span className="flex items-center gap-1">
                          <Lock className="w-4 h-4" />
                          مقفول
                        </span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <Button 
                      type="submit" 
                      disabled={!selectedModuleId || isSubmitting}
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
                          {editingId ? 'تحديث الدرس' : 'إضافة الدرس'}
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

          {/* Lessons List */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="space-y-4">
                <h3 className="text-xl font-bold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  دروس الوحدة ({lessons.length})
                </h3>
                
                {lessons.length > 0 ? (
                  <div className="space-y-3">
                    {lessons.map((l) => (
                      <div key={l.id} className="flex items-center justify-between p-4 bg-white border border-blue-200 rounded-lg hover:shadow-md transition-shadow duration-300">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-lg" style={{ color: '#175CD3' }}>
                              #{l.order + 1} {l.title_ar || l.title_en}
                            </div>
                            <div className="flex items-center gap-4 text-sm" style={{ color: '#797979' }}>
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {Math.round((l.duration || 0) / 60)} دقيقة
                              </span>
                              {l.isLocked && (
                                <span className="flex items-center gap-1 text-red-600">
                                  <Lock className="w-4 h-4" />
                                  مقفول
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="px-4 py-2 border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-all duration-300"
                            onClick={() => startEdit(l.id)}
                            disabled={isSubmitting}
                          >
                            <Edit className="w-4 h-4" />
                            تعديل
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="px-4 py-2 border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-all duration-300"
                            onClick={() => handleDelete(l.id)}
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
                    <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد دروس</h3>
                    <p className="text-gray-600">ابدأ بإضافة درس جديد لهذه الوحدة</p>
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">اختر كورس ووحدة أولاً</h3>
            <p className="text-gray-600">يرجى اختيار كورس ووحدة لعرض وإدارة دروسها</p>
          </div>
        </Card>
      )}
      </div>
    </>
  );
};

export default LessonsPage;


