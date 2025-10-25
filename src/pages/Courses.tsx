import React, { useState, useEffect } from 'react';
import Button from '@/components/UI/Button';
import PageHeader from '@/components/UI/PageHeader';
import { useApp } from '@/contexts/AppContext';
import CourseForm from '@/components/CourseForm';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import CourseDetails from '@/components/CourseDetails';
import { Course } from '@/types';
// import { COURSE_LEVELS, COURSE_STATUS } from '@/utils/constants';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye,
  Star,
  Clock,
  BookOpen,
  User,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const Courses: React.FC = () => {
  const { state, fetchCourses, fetchCourseById, createCourse, updateCourse, deleteCourse, fetchCategories, fetchInstructors, fetchCoursesByCategory } = useApp();
  const { courses, coursesLoading, coursesError, categories, instructors } = state;
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryCourses, setCategoryCourses] = useState<Course[]>([]);
  const [isLoadingCategory, setIsLoadingCategory] = useState(false);
  const [deleteCourseId, setDeleteCourseId] = useState<string | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [openPriceIds, setOpenPriceIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchCourses();
    fetchCategories();
    fetchInstructors();
    
    // Test API connection on page load
    const testConnection = async () => {
      try {
        console.log('🔍 Environment Variables:');
        console.log('  VITE_API_URL:', import.meta.env.VITE_API_URL);
        console.log('  Current API Base URL:', 'https://courses.api.inno-code.com/api');
        console.log('  Token exists:', !!localStorage.getItem('token'));
        console.log('  Token preview:', localStorage.getItem('token')?.substring(0, 20) + '...');
        
        const { testApiConnection } = await import('@/services/api');
        const isConnected = await testApiConnection();
        console.log('🔍 API Connection Test:', isConnected ? 'Success' : 'Failed');
      } catch (error) {
        console.error('🔍 API Connection Test Error:', error);
      }
    };
    testConnection();
  }, [fetchCourses, fetchCategories, fetchInstructors]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openDropdownId) {
        const target = event.target as HTMLElement;
        if (!target.closest('.dropdown-container')) {
          setOpenDropdownId(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openDropdownId]);

  // Fetch courses by category when category changes
  useEffect(() => {
    const fetchCategoryCourses = async () => {
      if (selectedCategory === 'all') {
        setCategoryCourses([]);
        return;
      }

      setIsLoadingCategory(true);
      try {
        console.log('🔍 Fetching courses for category:', selectedCategory);
        const courses = await fetchCoursesByCategory(selectedCategory);
        console.log('✅ Category courses fetched:', courses);
        setCategoryCourses(courses);
      } catch (error) {
        console.error('❌ Error fetching category courses:', error);
        setCategoryCourses([]);
      } finally {
        setIsLoadingCategory(false);
      }
    };

    fetchCategoryCourses();
  }, [selectedCategory, fetchCoursesByCategory]);

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    // Reset search when changing category
    setSearchTerm('');
  };

  const handleSearch = () => {
    // Search is handled by the filteredCourses logic
    // No need for additional API calls since we're doing client-side filtering
  };

  const handleDeleteCourse = (id: string) => {
    setDeleteCourseId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteCourseId) return;
    setIsSubmitting(true);
    try {
      const success = await deleteCourse(deleteCourseId);
      if (success) {
        setDeleteCourseId(null);
        if (selectedCategory !== 'all') {
          const courses = await fetchCoursesByCategory(selectedCategory);
          setCategoryCourses(courses);
        }
      }
    } catch (error) {
      console.error('❌ Error deleting course:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteCourseId(null);
  };

  const handleToggleDropdown = (courseId: string) => {
    setOpenDropdownId(openDropdownId === courseId ? null : courseId);
  };

  const handleCloseDropdown = () => {
    setOpenDropdownId(null);
  };

  const handleTogglePriceDetails = (courseId: string) => {
    setOpenPriceIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(courseId)) {
        newSet.delete(courseId);
      } else {
        newSet.add(courseId);
      }
      return newSet;
    });
  };

  const handleAddCourse = () => {
    setEditingCourse(null);
    setShowForm(true);
  };

  const handleEditCourse = (course: Course) => {
    console.log('🔧 Opening edit form for course:', course);
    console.log('🔧 Course instructorId:', course.instructorId);
    console.log('🔧 Course categoryId:', course.categoryId);
    console.log('🔧 Course instructor object:', course.instructor);
    console.log('🔧 Course category object:', course.category);
    console.log('🔧 Resolved instructorId:', course.instructorId || course.instructor?.id);
    console.log('🔧 Resolved categoryId:', course.categoryId || course.category?.id);
    setEditingCourse(course);
    setShowForm(true);
  };

  const handleViewCourse = async (courseId: string) => {
    const course = await fetchCourseById(courseId);
    if (course) {
      setSelectedCourse(course);
      setShowDetails(true);
    }
  };

  const handleFormSubmit = async (data: any): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      console.log('🚀 Starting course submission...');
      console.log('📊 Data being submitted:', data);
      
      let success = false;
      if (editingCourse) {
        console.log('✏️ Updating existing course:', editingCourse.id);
        console.log('📊 Update data:', data);
        success = await updateCourse(editingCourse.id, data);
        console.log('📊 Update result:', success);
      } else {
        console.log('➕ Creating new course...');
        success = await createCourse(data);
        console.log('📊 Create result:', success);
      }
      
      if (success) {
        console.log('✅ Course operation successful');
        setShowForm(false);
      setEditingCourse(null);
        
        // Refresh category courses if we're viewing a specific category
        if (selectedCategory !== 'all') {
          console.log('🔄 Refreshing category courses...');
          const courses = await fetchCoursesByCategory(selectedCategory);
          setCategoryCourses(courses);
        } else {
          // Always sync with backend to ensure persistence across refresh
          console.log('🔄 Refreshing all courses from backend...');
          await fetchCourses();
        }
      } else {
        console.log('❌ Course operation failed');
      }
      return success;
    } catch (error) {
      console.error('❌ Error submitting course:', error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCourse(null);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedCourse(null);
  };

  // Determine which courses to display based on category selection
  const coursesToFilter = selectedCategory === 'all' ? courses : categoryCourses;
  
  const filteredCourses = coursesToFilter.filter(course => {
    const matchesSearch = course.title_ar.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.title_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.instructor?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || 
                         (selectedStatus === 'active' && course.isActive) ||
                         (selectedStatus === 'inactive' && !course.isActive);
    
    return matchesSearch && matchesStatus;
  });

  const getStatusLabel = (isActive: boolean) => {
    return isActive ? 'نشط' : 'غير نشط';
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
      <div className="min-h-screen to-blue-100">
        <div className="space-y-8 p-6">
      {/* Page Header */}
        <PageHeader
          title="إدارة الكورسات"
          subtitle="إدارة جميع الكورسات والمحتوى التعليمي"
          right={(
            <Button 
              variant="inno"
              className="transition-all duration-300 animate-fade-in-up" 
              onClick={handleAddCourse}
              style={{ animationDelay: '0.8s' }}
            >
              <Plus className="w-5 h-5" />
              <span className="text-lg font-bold leading-normal">إضافة كورس جديد</span>
            </Button>
          )}
        >
          <div className="flex items-center gap-4 mt-4 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            {/* <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse-slow"></div>
              <span>نشط</span>
            </div> */}
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <BookOpen className="w-4 h-4" />
              <span>{courses.length} كورس</span>
        </div>
      </div>
        </PageHeader>

      {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100 animate-fade-in-up" style={{ animationDelay: '1s' }}>
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative group">
              <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-blue-300 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="البحث في الكورسات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-12 pl-4 py-3 border-2 border-blue-100 rounded-xl bg-blue-50 transition-all duration-300 focus:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:border-blue-400"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
            <select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="appearance-none px-4 py-3 pr-10 border-2 border-blue-100 rounded-xl bg-blue-50 transition-all duration-300 focus:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:border-blue-400 cursor-pointer"
              >
                <option value="all">جميع التصنيفات</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.title_ar}
                </option>
              ))}
            </select>
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Status Filter */}
            <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
                className="appearance-none px-4 py-3 pr-10 border-2 border-blue-100 rounded-xl bg-blue-50 transition-all duration-300 focus:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:border-blue-400 cursor-pointer"
            >
              <option value="all">جميع الحالات</option>
                <option value="active">نشط</option>
                <option value="inactive">غير نشط</option>
            </select>
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            <Button 
              className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 focus-visible:ring-4 focus-visible:ring-blue-300 focus-visible:ring-offset-2"
              onClick={handleSearch}
            >
              <Search className="w-4 h-4" />
              بحث
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {(coursesLoading || isLoadingCategory) ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200"></div>
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent absolute top-0 left-0"></div>
            </div>
            <span className="mt-4 text-lg text-gray-600 font-medium">
              {isLoadingCategory ? 'جاري تحميل كورسات التصنيف...' : 'جاري تحميل الكورسات...'}
            </span>
          </div>
        ) : coursesError ? (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-red-600 text-lg font-medium">{coursesError}</p>
          </div>
        ) : (
          <>
      {/* Courses Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredCourses.map((course, index) => (
                <div 
                  key={course.id} 
                  className={`relative group bg-white rounded-lg shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 overflow-visible border border-gray-100 animate-fade-in-up ${openPriceIds.has(course.id) ? 'z-[1000]' : ''}`}
                  style={{ 
                    animationDelay: `${index * 100}ms`,
                    animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`
                  }}
                >
            {/* Course Image */}
                  <div className="relative h-56 bg-gradient-to-br from-blue-50 to-blue-100 overflow-hidden rounded-t-lg">
                    {course.image ? (
                      <img 
                        src={course.image} 
                        alt={course.title_ar}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-6xl font-bold text-blue-300">
                          {course.title_ar.charAt(0)}
                        </div>
                      </div>
                    )}
                    <div className="absolute top-4 right-4 flex gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold text-white backdrop-blur-sm" style={{ backgroundColor: '#151D27' }}>
                        {getStatusLabel(course.isActive || false)}
                      </span>
                      {course.hasDiscount && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold text-white backdrop-blur-sm" style={{ backgroundColor: '#175CD3' }}>
                          خصم
              </span>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>

                  <div className="p-6 space-y-4">
              {/* Course Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1">
                        <h3 className="font-bold mb-2 line-clamp-2 text-lg group-hover:opacity-80 transition-colors" style={{ color: '#175CD3' }}>
                          {course.title_ar}
                  </h3>
                        <p className="text-sm flex items-center gap-2" style={{ color: '#797979' }}>
                          <User className="w-4 h-4" />
                          {course.instructor?.name || 'غير محدد'}
                        </p>
                        <p className="text-sm flex items-center gap-2" style={{ color: '#797979' }}>
                          <BookOpen className="w-4 h-4" />
                          {course.category?.title_ar || 'غير محدد'}
                        </p>
                </div>
                      <div className="relative dropdown-container">
                        <button
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                          onClick={() => handleToggleDropdown(course.id)}
                        >
                          <MoreHorizontal className="w-5 h-5 text-blue-400" />
                        </button>
                        
                        {/* Dropdown Menu */}
                        {openDropdownId === course.id && (
                          <div 
                            className="absolute left-0 top-full mt-2 w-48 bg-white rounded-xl shadow-2xl border border-blue-200 py-2 z-[9999]"
                          >
                            <button
                              className="w-full px-4 py-2 text-right text-sm hover:bg-blue-50 transition-colors flex items-center gap-2"
                              onClick={() => {
                                handleViewCourse(course.id);
                                handleCloseDropdown();
                              }}
                            >
                              <Eye className="w-4 h-4 text-gray-500" />
                              عرض التفاصيل
                            </button>
                            <button
                              className="w-full px-4 py-2 text-right text-sm hover:bg-blue-50 transition-colors flex items-center gap-2"
                              onClick={() => {
                                handleEditCourse(course);
                                handleCloseDropdown();
                              }}
                            >
                              <Edit className="w-4 h-4 text-gray-500" />
                              تعديل
                            </button>
                            <button
                              className="w-full px-4 py-2 text-right text-sm hover:bg-red-50 transition-colors flex items-center gap-2 text-red-600"
                              onClick={() => {
                                handleDeleteCourse(course.id);
                                handleCloseDropdown();
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                              حذف
                </button>
                          </div>
                        )}
                      </div>
              </div>

              {/* Course Description */}
                    <p className="line-clamp-2 leading-relaxed text-sm" style={{ color: '#797979' }}>
                      {course.description_ar}
              </p>

              {/* Course Meta */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-gray-200">
                  <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="font-semibold" style={{ color: '#797979' }}>{course.avgRating || 0}</span>
                        <span className="text-sm" style={{ color: '#797979' }}>({course.reviewsCount || 0})</span>
                  </div>
                  <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span className="text-sm" style={{ color: '#797979' }}>{course.estimatedTime || 'غير محدد'}</span>
                </div>
              </div>

              {/* Course Status */}
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    course.hasAccess ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {course.hasAccess ? 'لديه وصول' : 'بدون وصول'}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    course.isEnrolled ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {course.isEnrolled ? 'مسجل' : 'غير مسجل'}
                </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    course.isPaid ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                  }`}>
                    {course.isPaid ? 'مدفوع' : 'غير مدفوع'}
                </span>
                </div>
                
                {/* Order Information */}
                {course.order && Array.isArray(course.order) && course.order.length > 0 && (
                  <div className="p-3 rounded-lg bg-gray-50 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <span className="text-sm font-medium text-gray-700">معلومات الطلب</span>
                    </div>
                    <div className="text-xs text-gray-600">
                      عدد الطلبات: {course.order.length}
                    </div>
                  </div>
                )}
              </div>

              {/* Course Price Section */}
              <div className="space-y-3 pt-2 relative">
                {/* Price Summary */}
              <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold" style={{ color: '#175CD3' }}>
                      {course.hasDiscount ? course.finalPrice : course.price} ج
                    </span>
                    {course.hasDiscount && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        خصم {course.savedAmount} ج
                  </span>
                    )}
                </div>
                  
                  {/* Price Details Toggle */}
                  <button
                    onClick={() => handleTogglePriceDetails(course.id)}
                    className="flex items-center gap-1 px-3 py-1 text-xs text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                  >
                    <span>تفاصيل السعر</span>
                    {openPriceIds.has(course.id) ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </button>
                </div>

                {/* Detailed Price Breakdown (absolute dropdown) */}
                {openPriceIds.has(course.id) && (
                  <div className="space-y-2 p-3 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200 animate-in slide-in-from-top-2 duration-300 absolute left-0 right-0 top-full mt-2 z-[9999] shadow-2xl">
                    {course.hasDiscount ? (
                      <div className="space-y-3">
                        {/* السعر الأصلي */}
                        <div className="flex items-center justify-between p-2 bg-white rounded-md border border-gray-200">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                            <span className="text-sm font-medium text-gray-700">السعر الأصلي</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-600 line-through">
                            {course.price} ج
                          </span>
                        </div>

                        {/* سعر الخصم */}
                        <div className="flex items-center justify-between p-2 bg-white rounded-md border border-blue-200">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-sm font-medium text-blue-700">سعر الخصم</span>
                          </div>
                          <span className="text-sm font-semibold text-blue-600">
                            {course.discountPrice} ج
                          </span>
                        </div>

                        {/* السعر النهائي */}
                        <div className="flex items-center justify-between p-2 bg-green-100 rounded-md border border-green-300">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                            <span className="text-sm font-bold text-green-800">السعر النهائي</span>
                          </div>
                          <span className="text-sm font-bold text-green-700">
                            {course.finalPrice} ج
                          </span>
                        </div>

                        {/* المبلغ المحفوظ */}
                        <div className="flex items-center justify-between p-2 bg-gradient-to-r from-green-100 to-blue-100 rounded-md border border-green-300">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-sm font-bold text-green-800">المبلغ المحفوظ</span>
                          </div>
                          <span className="text-sm font-bold text-green-700">
                            {course.savedAmount} ج
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-white rounded-md border border-gray-200 text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                          </svg>
                          <span className="text-sm font-medium text-gray-700">السعر العادي</span>
                        </div>
                        <div className="text-lg font-bold text-blue-600">
                          {course.price} ج
                        </div>
                        <div className="text-xs text-gray-500 mt-1">لا يوجد خصم متاح</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
                  </div>
                </div>
        ))}
      </div>

      {/* Empty State */}
            {filteredCourses.length === 0 && !coursesLoading && (
              <div className="bg-white rounded-2xl shadow-lg p-16 text-center border border-blue-200">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BookOpen className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold mb-3" style={{ color: 'rgba(21, 29, 39, 1)' }}>لا توجد كورسات</h3>
                <p className="mb-8 text-lg max-w-md mx-auto" style={{ color: '#797979' }}>
                  لم يتم العثور على كورسات تطابق معايير البحث. ابدأ بإنشاء كورسك الأول!
                </p>
                <Button 
                  variant="inno"
                  onClick={handleAddCourse}
                  className="px-8"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  إضافة كورس جديد
                </Button>
              </div>
            )}
        </>
      )}

        {/* Course Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-[#ADC7F4]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}>
            <div className="w-full max-w-5xl">
              {(() => {
                console.log('🔧 CourseForm props:', { 
                  course: editingCourse, 
                  categories: categories.length, 
                  instructors: instructors.length 
                });
                return null;
              })()}
              <CourseForm
                course={editingCourse}
                categories={categories}
                instructors={instructors}
                onSubmit={handleFormSubmit}
                onCancel={handleCloseForm}
                isLoading={isSubmitting}
              />
            </div>
          </div>
        )}

        {/* Course Details Modal */}
        {showDetails && selectedCourse && (
          <div className="fixed inset-0 bg-[#ADC7F4]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}>
            <div className="w-full max-w-6xl max-h-[95vh] overflow-y-auto">
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
                <CourseDetails
                  course={selectedCourse}
                  onClose={handleCloseDetails}
                  onEdit={() => {
                    setShowDetails(false);
                    handleEditCourse(selectedCourse);
                  }}
                />
              </div>
            </div>
          </div>
      )}
      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={deleteCourseId !== null}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message="هل أنت متأكد من حذف هذا الكورس؟ لا يمكن التراجع عن هذا الإجراء."
        confirmText="حذف"
        cancelText="إلغاء"
        isLoading={isSubmitting}
        variant="danger"
      />
    </div>
      </div>
    </>
  );
};

export default Courses;
