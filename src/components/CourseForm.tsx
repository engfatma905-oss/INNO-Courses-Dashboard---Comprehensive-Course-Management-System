import React, { useState, useEffect } from 'react';
import Button from '@/components/UI/Button';
import { Course, CourseFormData, Category, Instructor } from '@/types';
import { X, Image as ImageIcon, Upload, Plus, Trash2 } from 'lucide-react';

interface CourseFormProps {
  course?: Course | null;
  categories: Category[];
  instructors: Instructor[];
  onSubmit: (data: CourseFormData | FormData) => Promise<boolean>;
  onCancel: () => void;
  isLoading?: boolean;
}

const CourseForm: React.FC<CourseFormProps> = ({
  course,
  categories,
  instructors,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<CourseFormData>({
    title_en: '',
    title_ar: '',
    description_en: '',
    description_ar: '',
    price: 0,
    discountPrice: 0,
    isActive: true,
    instructorId: '',
    categoryId: '',
    tags: []
  });
  const [editingTagIndex, setEditingTagIndex] = useState<number | null>(null);
  const [editingTagValues, setEditingTagValues] = useState<{name_en: string, name_ar: string}>({name_en: '', name_ar: ''});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    if (course) {
      
      setFormData({
        title_en: course.title_en || '',
        title_ar: course.title_ar || '',
        description_en: course.description_en || '',
        description_ar: course.description_ar || '',
        price: course.price || 0,
        discountPrice: course.discountPrice || 0,
        isActive: Boolean(course.isActive),
        instructorId: course.instructorId || course.instructor?.id || '',
        categoryId: course.categoryId || course.category?.id || '',
        tags: course.tags ? course.tags.map(tag => `${tag.name_en}|${tag.name_ar}`) : []
      });
      
      
      // Handle image preview for existing course
      if (course.image) {
        // If it's a full URL, use it directly
        if (course.image.startsWith('http')) {
          setImagePreview(course.image);
        } else {
          // If it's a relative path, construct full URL
          setImagePreview(`https://courses.api.inno-code.com/${course.image}`);
        }
      } else {
        setImagePreview('');
      }
    } else {
      // Reset form for new course
      setFormData({
        title_en: '',
        title_ar: '',
        description_en: '',
        description_ar: '',
        price: 0,
        discountPrice: 0,
        isActive: true,
        instructorId: '',
        categoryId: '',
        tags: []
      });
      setImagePreview('');
    }
  }, [course, instructors, categories]);

  // Additional useEffect to ensure form data is updated when course changes
  useEffect(() => {
    if (course) {
    }
  }, [course, formData.instructorId, formData.categoryId]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title_en.trim()) {
      newErrors.title_en = 'English title is required';
    }

    if (!formData.title_ar.trim()) {
      newErrors.title_ar = 'Arabic title is required';
    }

    if (!formData.description_en.trim()) {
      newErrors.description_en = 'English description is required';
    }

    if (!formData.description_ar.trim()) {
      newErrors.description_ar = 'Arabic description is required';
    }

    if (formData.price <= 0) {
      newErrors.price = 'Price must be greater than 0';
    }

    if ((formData.discountPrice || 0) < 0) {
      newErrors.discountPrice = 'Discount price must be greater than 0';
    }
    
    if ((formData.discountPrice || 0) > 0 && (formData.discountPrice || 0) >= formData.price) {
      newErrors.discountPrice = 'Discount price must be less than original price';
    }

    if (!formData.instructorId) {
      newErrors.instructorId = 'Instructor is required';
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }


    try {
      let success = false;
      
      if (course) {
        // Update existing course
        
        // For updates, we need to include the course ID
        const updateData: CourseFormData = {
          id: course.id,
          title_en: formData.title_en,
          title_ar: formData.title_ar,
          description_en: formData.description_en,
          description_ar: formData.description_ar,
          price: formData.price,
          discountPrice: formData.discountPrice,
          isActive: formData.isActive,
          instructorId: formData.instructorId,
          categoryId: formData.categoryId,
          tags: formData.tags,
          image: formData.image,
        };
        
        success = await onSubmit(updateData as any);
      } else {
        // Create new course
        
        // Generate a new UUID for the course
        const courseId = crypto.randomUUID();
        const createData: CourseFormData = {
          id: courseId,
          title_en: formData.title_en,
          title_ar: formData.title_ar,
          description_en: formData.description_en,
          description_ar: formData.description_ar,
          price: formData.price,
          discountPrice: formData.discountPrice,
          isActive: formData.isActive,
          instructorId: formData.instructorId,
          categoryId: formData.categoryId,
          tags: formData.tags,
          image: formData.image,
        };
        
        success = await onSubmit(createData as any);
      }

      if (success) {
        // Reset form only for new courses
        if (!course) {
          setFormData({
            title_en: '',
            title_ar: '',
            description_en: '',
            description_ar: '',
            price: 0,
            discountPrice: 0,
            isActive: true,
            instructorId: '',
            categoryId: '',
            tags: []
          });
          setImagePreview('');
        }
        setErrors({});
      } else {
      }
    } catch (error) {
      console.error('❌ Error submitting form:', error);
    }
  };

  const handleInputChange = (field: keyof CourseFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Store file reference in formData for now (simplified)
      setFormData(prev => ({ ...prev, image: file })); // Store file when selected
      
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      
      if (errors.image) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.image;
          return newErrors;
        });
      }
    }
  };

  const addTag = (name_en: string, name_ar: string) => {
    const trimmedEn = name_en.trim();
    const trimmedAr = name_ar.trim();
    
    if (!trimmedEn || !trimmedAr) {
      setErrors(prev => ({
        ...prev,
        tags: 'يجب إدخال اسم الـ tag بالعربي والإنجليزي'
      }));
      return;
    }

    // Create tag string in the format: "name_en|name_ar"
    const tagString = `${trimmedEn}|${trimmedAr}`;

    // Check for duplicate tags
    const existingTags = formData.tags || [];
    const isDuplicate = existingTags.some(tag => {
      const [existingEn, existingAr] = tag.split('|');
      return existingEn.toLowerCase() === trimmedEn.toLowerCase() ||
             existingAr.toLowerCase() === trimmedAr.toLowerCase();
    });

    if (isDuplicate) {
      setErrors(prev => ({
        ...prev,
        tags: 'لا يمكن كتابة نفس اسم الـ tag مرتين'
      }));
      return;
    }

    setFormData(prev => ({
      ...prev,
      tags: [...existingTags, tagString]
    }));

    // Clear tag error if it exists
    if (errors.tags) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.tags;
        return newErrors;
      });
    }
  };

  const removeTag = (indexToRemove: number) => {
    setFormData(prev => ({
      ...prev,
      tags: (prev.tags || []).filter((_, index) => index !== indexToRemove)
    }));
  };

  const startEditTag = (index: number) => {
    const tag = formData.tags?.[index];
    if (tag) {
      const [nameEn, nameAr] = tag.split('|');
      setEditingTagIndex(index);
      setEditingTagValues({ name_en: nameEn, name_ar: nameAr });
    }
  };

  const cancelEditTag = () => {
    setEditingTagIndex(null);
    setEditingTagValues({ name_en: '', name_ar: '' });
  };

  const saveEditTag = () => {
    if (editingTagIndex !== null && editingTagValues.name_en.trim() && editingTagValues.name_ar.trim()) {
      const newTagString = `${editingTagValues.name_en.trim()}|${editingTagValues.name_ar.trim()}`;
      
      // Check for duplicates (excluding the current tag being edited)
      const existingTags = formData.tags || [];
      const isDuplicate = existingTags.some((tag, index) => {
        if (index === editingTagIndex) return false; // Skip the tag being edited
        const [existingEn, existingAr] = tag.split('|');
        return existingEn.toLowerCase() === editingTagValues.name_en.toLowerCase() ||
               existingAr.toLowerCase() === editingTagValues.name_ar.toLowerCase();
      });

      if (isDuplicate) {
        setErrors(prev => ({
          ...prev,
          tags: 'لا يمكن كتابة نفس اسم الـ tag مرتين'
        }));
        return;
      }

      setFormData(prev => ({
        ...prev,
        tags: (prev.tags || []).map((tag, index) => 
          index === editingTagIndex ? newTagString : tag
        )
      }));

      // Clear tag error if it exists
      if (errors.tags) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.tags;
          return newErrors;
        });
      }

      cancelEditTag();
    }
  };

  return (
    <div className="w-full max-h-[95vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-gray-100">
      <div className="p-8 space-y-8">
        {/* Header with Actions */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2 text-gray-800">
              {course ? 'تعديل الكورس' : 'إضافة كورس جديد'}
            </h2>
            <p className="text-lg text-gray-500">
              {course ? 'قم بتحديث معلومات الكورس' : 'املأ البيانات التالية لإنشاء كورس جديد'}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={onCancel}
            className="p-3 rounded-xl transition-all duration-300"
          >
            <X className="w-6 h-6" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8" dir="rtl">
          {/* Course Titles */}
          <div className="bg-white rounded-lg p-6 shadow-lg border border-blue-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'rgba(21, 29, 39, 1)' }}>عناوين الكورس</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 text-right">
                <label htmlFor="title_ar" className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  عنوان الكورس (عربي)
                </label>
                <input
                  type="text"
                  id="title_ar"
                  value={formData.title_ar}
                  onChange={(e) => handleInputChange('title_ar', e.target.value)}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 ${
                    errors.title_ar ? 'border-red-500 bg-red-50' : 'border-blue-200 bg-white'
                  }`}
                  placeholder="أدخل العنوان بالعربية"
                  dir="rtl"
                  disabled={isLoading}
                />
                {errors.title_ar && (
                  <p className="text-sm text-red-600 flex items-center gap-1 justify-end">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.title_ar}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="title_en" className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  English Title
                </label>
                <input
                  type="text"
                  id="title_en"
                  value={formData.title_en}
                  onChange={(e) => handleInputChange('title_en', e.target.value)}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 ${
                    errors.title_en ? 'border-red-500 bg-red-50' : 'border-blue-200 bg-white'
                  }`}
                  placeholder="Enter English title"
                  disabled={isLoading}
                />
                {errors.title_en && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.title_en}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Course Descriptions */}
          <div className="bg-white rounded-lg p-6 shadow-lg border border-blue-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'rgba(21, 29, 39, 1)' }}>أوصاف الكورس</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 text-right">
                <label htmlFor="description_en" className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  English Description
                </label>
                <textarea
                  id="description_en"
                  value={formData.description_en}
                  onChange={(e) => handleInputChange('description_en', e.target.value)}
                  rows={4}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 resize-none ${
                    errors.description_en ? 'border-red-500 bg-red-50' : 'border-blue-200 bg-white'
                  }`}
                  placeholder="Enter English description"
                  disabled={isLoading}
                />
                {errors.description_en && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.description_en}
                  </p>
                )}
              </div>

              <div className="space-y-2 text-right">
                <label htmlFor="description_ar" className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  Arabic Description
                </label>
                <textarea
                  id="description_ar"
                  value={formData.description_ar}
                  onChange={(e) => handleInputChange('description_ar', e.target.value)}
                  rows={4}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 resize-none ${
                    errors.description_ar ? 'border-red-500 bg-red-50' : 'border-blue-200 bg-white'
                  }`}
                  placeholder="أدخل الوصف بالعربية"
                  dir="rtl"
                  disabled={isLoading}
                />
                {errors.description_ar && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.description_ar}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Price and Discount */}
          <div className="bg-white rounded-lg p-6 shadow-lg border border-blue-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'rgba(21, 29, 39, 1)' }}>التسعير والإعدادات</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label htmlFor="price" className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  السعر الأصلي (ر.س)
                </label>
                <input
                  type="number"
                  id="price"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 ${
                    errors.price ? 'border-red-500 bg-red-50' : 'border-blue-200 bg-white'
                  }`}
                  placeholder="0"
                  disabled={isLoading}
                />
                {errors.price && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="discountPrice" className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  سعر الخصم (ر.س)
                </label>
                <input
                  type="number"
                  id="discountPrice"
                  value={formData.discountPrice || ''}
                  onChange={(e) => handleInputChange('discountPrice', parseFloat(e.target.value) || 0)}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 ${
                    errors.discountPrice ? 'border-red-500 bg-red-50' : 'border-blue-200 bg-white'
                  }`}
                  placeholder="0"
                  disabled={isLoading}
                />
                {errors.discountPrice && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.discountPrice}
                  </p>
                )}
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-end gap-3">
                  <label className="flex items-center cursor-pointer gap-3">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => handleInputChange('isActive', e.target.checked)}
                      className="w-5 h-5 text-blue-600 bg-white border-blue-300 rounded focus:ring-blue-500 focus:ring-2"
                      disabled={isLoading}
                    />
                    <span className="text-sm font-medium" style={{ color: 'rgba(21, 29, 39, 1)' }}>نشط</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Instructor and Category */}
          <div className="bg-white rounded-lg p-6 shadow-lg border border-blue-200">
            <h3 className="text-xl font-bold mb-6" style={{ color: 'rgba(21, 29, 39, 1)' }}>
              المدرب والتصنيف
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="instructorId" className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  المدرب
                </label>
                <div className="relative">
                  <select
                    id="instructorId"
                    value={formData.instructorId}
                    onChange={(e) => {
                      handleInputChange('instructorId', e.target.value);
                    }}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 appearance-none cursor-pointer ${
                      errors.instructorId ? 'border-red-500 bg-red-50' : 'border-blue-200 bg-blue-50 focus:bg-white'
                    }`}
                    disabled={isLoading}
                  >
                    <option value="">اختر المدرب</option>
                    {instructors.map(instructor => (
                      <option key={instructor.id} value={instructor.id}>
                        {instructor.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                {errors.instructorId && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.instructorId}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="categoryId" className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  التصنيف
                </label>
                <div className="relative">
                  <select
                    id="categoryId"
                    value={formData.categoryId}
                    onChange={(e) => {
                      handleInputChange('categoryId', e.target.value);
                    }}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 appearance-none cursor-pointer ${
                      errors.categoryId ? 'border-red-500 bg-red-50' : 'border-blue-200 bg-blue-50 focus:bg-white'
                    }`}
                    disabled={isLoading}
                  >
                    <option value="">اختر التصنيف</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.title_ar}
                      </option>
                    ))}
                  </select>
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                {errors.categoryId && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.categoryId}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Course Image */}
          <div className="bg-white rounded-lg p-6 shadow-lg border border-blue-200">
            <h3 className="text-xl font-bold mb-6" style={{ color: 'rgba(21, 29, 39, 1)' }}>
              صورة الكورس
            </h3>
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="file"
                  id="image"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isLoading}
                />
                <label
                  htmlFor="image"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-blue-300 rounded-lg cursor-pointer bg-blue-50 hover:bg-blue-100 transition-colors duration-300"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-2 text-blue-400" />
                    <p className="mb-2 text-sm text-blue-600">
                      <span className="font-semibold">انقر لرفع صورة</span> أو اسحب وأفلت
                    </p>
                    <p className="text-xs text-blue-500">PNG, JPG, GIF (MAX. 10MB)</p>
                  </div>
                </label>
              </div>
              
              {/* Image Preview */}
              {(imagePreview || formData.image) && (
                <div className="mt-4">
                  <p className="text-sm font-semibold mb-3" style={{ color: 'rgba(21, 29, 39, 1)' }}>معاينة الصورة:</p>
                  <div className="relative w-40 h-40 border-2 border-blue-200 rounded-lg overflow-hidden bg-blue-50">
                    <img
                      src={imagePreview || (typeof formData.image === 'string' ? formData.image : '')}
                      alt="Course preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-blue-100 hidden">
                      <ImageIcon className="w-12 h-12 text-blue-400" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

            {/* Tags */}
            <div className="bg-white rounded-lg p-6 shadow-lg border border-blue-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
                <h3 className="text-xl font-bold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                  العلامات
                </h3>
                <Button
                  type="button"
                  onClick={() => {
                    const tagArInput = document.getElementById('tag_ar') as HTMLInputElement;
                    const tagEnInput = document.getElementById('tag_en') as HTMLInputElement;
                    
                    if (tagArInput && tagEnInput) {
                      addTag(tagEnInput.value, tagArInput.value);
                      tagArInput.value = '';
                      tagEnInput.value = '';
                    }
                  }}
                  disabled={isLoading}
                  className="h-10 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">إضافة علامة</span>
                </Button>
              </div>
            <div className="space-y-4">
              {/* Display existing tags */}
              {(formData.tags || []).length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-600">العلامات المضافة ({(formData.tags || []).length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(formData.tags || []).map((tag, index) => {
                      const [nameEn, nameAr] = tag.split('|');
                      
                      // If this tag is being edited, show edit form
                      if (editingTagIndex === index) {
                        return (
                          <div
                            key={index}
                            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg"
                          >
                            <div className="flex flex-col gap-1">
                              <input
                                type="text"
                                value={editingTagValues.name_ar}
                                onChange={(e) => setEditingTagValues(prev => ({ ...prev, name_ar: e.target.value }))}
                                className="w-20 px-2 py-1 text-xs border border-green-300 rounded bg-white"
                                placeholder="عربي"
                                dir="rtl"
                              />
                              <input
                                type="text"
                                value={editingTagValues.name_en}
                                onChange={(e) => setEditingTagValues(prev => ({ ...prev, name_en: e.target.value }))}
                                className="w-20 px-2 py-1 text-xs border border-green-300 rounded bg-white"
                                placeholder="English"
                              />
                            </div>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={saveEditTag}
                                className="p-1 hover:bg-green-100 rounded text-green-600 hover:text-green-700"
                                title="حفظ"
                              >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditTag}
                                className="p-1 hover:bg-red-100 rounded text-red-500 hover:text-red-700"
                                title="إلغاء"
                              >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        );
                      }
                      
                      // Normal tag display
                      return (
                        <div
                          key={index}
                          className="group relative inline-flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg hover:shadow-sm transition-all duration-200"
                        >
                          <div className="text-right">
                            <div className="font-semibold text-blue-800 text-sm">{nameAr}</div>
                            <div className="text-xs text-blue-600 opacity-75">{nameEn}</div>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <button
                              type="button"
                              onClick={() => startEditTag(index)}
                              className="p-1 hover:bg-blue-100 rounded text-blue-500 hover:text-blue-700"
                              title="تعديل"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeTag(index)}
                              className="p-1 hover:bg-red-100 rounded text-red-500 hover:text-red-700"
                              title="حذف"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tag input form */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-600">إضافة علامة جديدة</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                      اسم العلامة (عربي)
                    </label>
                    <input
                      type="text"
                      id="tag_ar"
                      placeholder="أدخل اسم العلامة بالعربية"
                      className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white"
                      dir="rtl"
                      disabled={isLoading}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const tagArInput = document.getElementById('tag_ar') as HTMLInputElement;
                          const tagEnInput = document.getElementById('tag_en') as HTMLInputElement;
                          
                          if (tagArInput && tagEnInput && tagArInput.value.trim() && tagEnInput.value.trim()) {
                            addTag(tagEnInput.value, tagArInput.value);
                            tagArInput.value = '';
                            tagEnInput.value = '';
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
                      Tag Name (English)
                    </label>
                    <input
                      type="text"
                      id="tag_en"
                      placeholder="Enter tag name in English"
                      className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-blue-50 focus:bg-white"
                      disabled={isLoading}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const tagArInput = document.getElementById('tag_ar') as HTMLInputElement;
                          const tagEnInput = document.getElementById('tag_en') as HTMLInputElement;
                          
                          if (tagArInput && tagEnInput && tagArInput.value.trim() && tagEnInput.value.trim()) {
                            addTag(tagEnInput.value, tagArInput.value);
                            tagArInput.value = '';
                            tagEnInput.value = '';
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Error message */}
              {errors.tags && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.tags}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="bg-white rounded-lg p-6 shadow-lg border border-blue-200">
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    جاري الحفظ...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {course ? 'تحديث الكورس' : 'إضافة الكورس'}
                  </div>
                )}
              </Button>
              <Button
                type="button"
                onClick={onCancel}
                disabled={isLoading}
                className="px-8 py-4 border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-all duration-300 disabled:opacity-50"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseForm;