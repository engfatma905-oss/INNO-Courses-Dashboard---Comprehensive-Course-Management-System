import React from 'react';
import Button from '@/components/UI/Button';
import { Course } from '@/types';
import { 
  X, 
  Star, 
  Users, 
  Clock, 
  Tag, 
  BookOpen, 
  Calendar,
  User,
  Edit
} from 'lucide-react';

interface CourseDetailsProps {
  course: Course;
  onClose: () => void;
  onEdit?: () => void;
}

const CourseDetails: React.FC<CourseDetailsProps> = ({
  course,
  onClose,
  onEdit
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-[#ADC7F4]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}>
      <div className="w-full max-w-6xl max-h-[95vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-gray-100">
        <div className="p-8 space-y-8">
          {/* Header with Actions */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2 text-gray-800" >تفاصيل الكورس</h1>
              <p className="text-lg  text-gray-500">معلومات شاملة عن الكورس</p>
            </div>
            <div className="flex gap-3">
              {onEdit && (
                <Button 
                  variant="primary"
                  className="px-6 py-3 rounded-xl transition-all duration-300"
                  onClick={onEdit}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  تعديل
                </Button>
              )}
              <Button 
                variant="outline"
                className="p-3 rounded-xl transition-all duration-300"
                onClick={onClose}
              >
                <X className="w-6 h-6" />
              </Button>
            </div>
          </div>

          {/* Course Header */}
          <div className="bg-white rounded-lg shadow-lg p-8 border border-gray-100">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Course Image */}
              <div className="w-full lg:w-96 h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center overflow-hidden">
                {course.image ? (
                  <img 
                    src={course.image} 
                    alt={course.title_ar}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="text-center">
                    <BookOpen className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                    <span className="text-gray-500 text-lg">لا توجد صورة</span>
                  </div>
                )}
              </div>

              {/* Course Info */}
              <div className="flex-1 space-y-6">
                <div>
                  <h1 className="text-3xl font-bold mb-3 text-gray-800">{course.title_ar}</h1>
                  <h2 className="text-xl mb-6 text-gray-500">{course.title_en}</h2>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 px-3 py-2 bg-white border border-blue-200 rounded-lg">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-semibold" style={{ color: '#175CD3' }}>{course.avgRating || 0}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 px-3 py-2 bg-white border border-blue-200 rounded-lg">
                    <Users className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-semibold" style={{ color: '#175CD3' }}>{course.reviewsCount || 0}</span>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-2 bg-white border border-blue-200 rounded-lg">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-semibold" style={{ color: '#175CD3' }}>{course.estimatedTime || 'غير محدد'}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 px-3 py-2 bg-white border border-blue-200 rounded-lg">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-semibold" style={{ color: '#175CD3' }}>{formatDate(course.createdAt)}</span>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex gap-3">
                  <span className="px-4 py-2 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: course.isActive ? '#175CD3' : '#EF4444' }}>
                    {course.isActive ? 'نشط' : 'غير نشط'}
                  </span>
                  {course.hasDiscount && (
                    <span className="px-4 py-2 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: '#175CD3' }}>
                      خصم متاح
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Course Descriptions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow-lg p-6 border border-blue-200">
              <label className="block text-sm font-semibold mb-3" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                الوصف بالعربية
              </label>
              <p className="leading-relaxed text-lg" style={{ color: '#797979' }}>{course.description_ar}</p>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6 border border-blue-200">
              <label className="block text-sm font-semibold mb-3" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                English Description
              </label>
              <p className="leading-relaxed text-lg" style={{ color: '#797979' }}>{course.description_en}</p>
            </div>
          </div>

          {/* Course Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Pricing */}
            <div className="bg-white rounded-lg shadow-lg p-6 border border-blue-200">
              <label className="block text-sm font-semibold mb-3" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                التسعير
              </label>
              <div className="space-y-2">
                {/* السعر الأصلي */}
                <div className="flex justify-between items-center p-2 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-md">
                  <span className="text-xs font-medium text-blue-700">السعر الأصلي</span>
                  <span className="text-sm font-bold text-blue-800">{course.price} ر.س</span>
                </div>
                
                {course.hasDiscount && (
                  <>
                    {/* سعر الخصم */}
                    <div className="flex justify-between items-center p-2 bg-gradient-to-r from-blue-100 to-blue-200 border border-blue-300 rounded-md">
                      <span className="text-xs font-medium text-blue-800">سعر الخصم</span>
                      <span className="text-sm font-bold text-blue-900">{course.discountPrice} ر.س</span>
                    </div>
                    
                    {/* السعر النهائي */}
                    <div className="flex justify-between items-center p-2 bg-gradient-to-r from-blue-200 to-blue-300 border border-blue-400 rounded-md">
                      <span className="text-xs font-medium text-blue-900">السعر النهائي</span>
                      <span className="text-base font-bold text-blue-950">{course.finalPrice} ر.س</span>
                    </div>
                    
                    {/* المبلغ المحفوظ */}
                    <div className="flex justify-between items-center p-2 bg-gradient-to-r from-blue-300 to-blue-400 border border-blue-500 rounded-md">
                      <span className="text-xs font-medium text-blue-950">المبلغ المحفوظ</span>
                      <span className="text-sm font-bold text-white">{course.savedAmount} ر.س</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Instructor & Category */}
            <div className="bg-white rounded-lg shadow-lg p-6 border border-blue-200">
              <label className="block text-sm font-semibold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                المدرب والتصنيف
              </label>
              <div className="space-y-6">
                <div className="p-4 bg-white border border-blue-200 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-lg" style={{ color: '#175CD3' }}>{course.instructor?.name || 'غير محدد'}</p>
                      {course.instructor?.email && (
                        <p className="text-sm" style={{ color: '#797979' }}>{course.instructor.email}</p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-white border border-blue-200 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Tag className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-lg" style={{ color: '#175CD3' }}>{course.category?.title_ar || 'غير محدد'}</p>
                      {course.category?.title_en && (
                        <p className="text-sm" style={{ color: '#797979' }}>{course.category.title_en}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

      {/* Access & Enrollment */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-200">
        <label className="block text-sm font-semibold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
          الوصول والتسجيل
        </label>
        <div className="flex flex-wrap gap-3 mb-4">
          <span className="px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm" style={{ color: '#175CD3' }}>
            حالة الوصول: {course.hasAccess === null || course.hasAccess === undefined ? 'غير محدد' : (course.hasAccess ? 'لديه وصول' : 'بدون وصول')}
          </span>
          <span className="px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm" style={{ color: '#175CD3' }}>
            مسجل: {course.isEnrolled ? 'نعم' : 'لا'}
          </span>
          <span className="px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm" style={{ color: '#175CD3' }}>
            مدفوع: {course.isPaid ? 'نعم' : 'لا'}
          </span>
          <span className="px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm" style={{ color: '#175CD3' }}>
            عدد الطلاب: {course.studentCount ?? (course.students ? course.students.length : 0)}
          </span>
        </div>
        <div className="mt-4">
          <h4 className="font-semibold mb-3" style={{ color: '#175CD3' }}>الطلاب</h4>
          { course.students && course.students.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {course.students.map((s: any) => (
                <div key={s.id} className="p-3 bg-white border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-medium" style={{ color: '#175CD3' }}>{s.name || s.fullName || 'طالب'}</span>
                    {s.email && <span className="text-sm" style={{ color: '#797979' }}>{s.email}</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm" style={{ color: '#797979' }}>لا يوجد طلاب</div>
          )}
        </div>
      </div>

      {/* Modules */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-200">
        <label className="block text-sm font-semibold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
          الوحدات ({course.modules ? course.modules.length : 0})
        </label>
        {course.modules && course.modules.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {course.modules.map((module) => (
              <div key={module.id} className="p-4 bg-white border border-blue-200 rounded-xl hover:shadow-md transition-shadow duration-300">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-bold text-lg mb-1" style={{ color: '#175CD3' }}>{module.title_ar}</h4>
                    <p className="mb-2" style={{ color: '#797979' }}>{module.title_en}</p>
                    {module.lessons && module.lessons.length > 0 && (
                      <div className="flex items-center gap-4 text-sm" style={{ color: '#797979' }}>
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-4 h-4" />
                          {module.lessons.length} درس
                        </span>
                        {module.lessons[0].duration && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {module.lessons[0].duration} دقيقة
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                    #{module.order}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm" style={{ color: '#797979' }}>لا توجد وحدات</div>
        )}
      </div>

      {/* Reviews */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-200">
        <label className="block text-sm font-semibold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
          المراجعات ({course.reviews ? course.reviews.length : 0})
        </label>
        {course.reviews && course.reviews.length > 0 ? (
          <div className="space-y-6">
            {course.reviews.map((review) => (
              <div key={review.id} className="p-4 bg-white border border-blue-200 rounded-xl">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold text-sm">
                        {review.user.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold" style={{ color: '#175CD3' }}>{review.user.name}</span>
                      <div className="flex items-center gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="text-sm ml-2" style={{ color: '#797979' }}>{review.rating}/5</span>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="leading-relaxed" style={{ color: '#797979' }}>{review.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm" style={{ color: '#797979' }}>لا توجد مراجعات</div>
        )}
      </div>

      {/* Tags */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-200">
        <label className="block text-sm font-semibold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
          العلامات ({course.tags ? course.tags.length : 0})
        </label>
        {course.tags && course.tags.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {course.tags.map((tag) => (
              <div
                key={tag.id}
                className="px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 rounded-lg text-sm font-medium border border-blue-200"
              >
                <div className="text-right">
                  <div className="font-semibold">{tag.name_ar}</div>
                  <div className="text-xs opacity-75">{tag.name_en}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm" style={{ color: '#797979' }}>لا توجد علامات</div>
        )}
      </div>

      {/* Technical Meta */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-200">
        <label className="block text-sm font-semibold mb-4" style={{ color: 'rgba(21, 29, 39, 1)' }}>
          معلومات تقنية
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3 bg-white border border-blue-200 rounded-lg">
            <div className="text-xs" style={{ color: '#797979' }}>Course ID</div>
            <div className="text-sm font-semibold" style={{ color: '#175CD3' }}>{course.id}</div>
          </div>
          <div className="p-3 bg-white border border-blue-200 rounded-lg">
            <div className="text-xs" style={{ color: '#797979' }}>Instructor ID</div>
            <div className="text-sm font-semibold" style={{ color: '#175CD3' }}>{course.instructorId}</div>
          </div>
          <div className="p-3 bg-white border border-blue-200 rounded-lg">
            <div className="text-xs" style={{ color: '#797979' }}>Category ID</div>
            <div className="text-sm font-semibold" style={{ color: '#175CD3' }}>{course.categoryId}</div>
          </div>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
