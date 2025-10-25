import React from 'react';
import { Course } from '@/types';
import { cn } from '@/utils/cn';
import { Users, Star, MoreHorizontal } from 'lucide-react';

interface RecentCoursesProps {
  courses: Course[];
}

const RecentCourses: React.FC<RecentCoursesProps> = ({ courses }) => {

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <h2 className="text-xl font-bold">أحدث الكورسات</h2>
        <p className="text-blue-100 text-sm mt-1">آخر الكورسات المضافة</p>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {courses.slice(0, 5).map((course, index) => (
            <div 
              key={course.id} 
              className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all duration-300 border border-gray-200 hover:shadow-md"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <span className="text-lg font-bold text-blue-600">
                    {(course.title_ar || course.title_en || 'ك').charAt(0)}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-lg">{course.title_ar || course.title_en || 'بدون عنوان'}</h4>
                  <p className="text-sm text-gray-600">{course.instructor?.name || 'غير محدد'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1 rounded-lg">
                  <Users className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">{course.reviewsCount || 0}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1 rounded-lg">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="font-medium">{course.avgRating || 0}</span>
                </div>
                
                <span className={cn(
                  "px-3 py-1 rounded-full text-xs font-semibold",
                  course.isActive ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'
                )}>
                  {course.isActive ? 'نشط' : 'غير نشط'}
                </span>
                
                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                  <MoreHorizontal className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
        
        {courses.length === 0 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📚</span>
            </div>
            <p className="text-gray-500">لا توجد كورسات بعد</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentCourses;
