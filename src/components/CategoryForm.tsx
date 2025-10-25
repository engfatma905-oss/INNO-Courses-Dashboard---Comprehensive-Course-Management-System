import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/UI/Card';
import Button from '@/components/UI/Button';
import { Category, CategoryFormData } from '@/types';
import { X, Image as ImageIcon } from 'lucide-react';

interface CategoryFormProps {
  category?: Category | null;
  onSubmit: (data: CategoryFormData | FormData) => Promise<boolean>;
  onCancel: () => void;
  isLoading?: boolean;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  category,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<CategoryFormData>({
    title_en: '',
    title_ar: '',
    icon: ''
  });
  const [errors, setErrors] = useState<Partial<CategoryFormData>>({});
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>('');

  useEffect(() => {
    if (category) {
      setFormData({
        title_en: category.title_en || '',
        title_ar: category.title_ar || '',
        icon: category.icon || ''
      });
      setIconPreview(category.icon || '');
    }
  }, [category]);

  const validateForm = (): boolean => {
    const newErrors: Partial<CategoryFormData> = {};

    if (!formData.title_en.trim()) {
      newErrors.title_en = 'English title is required';
    }

    if (!formData.title_ar.trim()) {
      newErrors.title_ar = 'Arabic title is required';
    }

    if (!iconFile && !formData.icon.trim()) {
      newErrors.icon = 'Icon is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Create FormData for file upload
    const submitData = new FormData();
    submitData.append('title_en', formData.title_en);
    submitData.append('title_ar', formData.title_ar);
    
    if (iconFile) {
      submitData.append('icon', iconFile);
    } else if (formData.icon) {
      submitData.append('icon', formData.icon);
    }

    const success = await onSubmit(submitData as any);
    if (success) {
      setFormData({ title_en: '', title_ar: '', icon: '' });
      setIconFile(null);
      setIconPreview('');
      setErrors({});
    }
  };

  const handleInputChange = (field: keyof CategoryFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIconFile(file);
      setFormData(prev => ({ ...prev, icon: '' })); // Clear URL when file is selected
      
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setIconPreview(previewUrl);
      
      if (errors.icon) {
        setErrors(prev => ({ ...prev, icon: undefined }));
      }
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>
          {category ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="p-2"
        >
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* English Title */}
          <div>
            <label htmlFor="title_en" className="block text-sm font-medium text-gray-700 mb-2">
              English Title
            </label>
            <input
              type="text"
              id="title_en"
              value={formData.title_en}
              onChange={(e) => handleInputChange('title_en', e.target.value)}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.title_en ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter English title"
              disabled={isLoading}
            />
            {errors.title_en && (
              <p className="mt-1 text-sm text-red-600">{errors.title_en}</p>
            )}
          </div>

          {/* Arabic Title */}
          <div>
            <label htmlFor="title_ar" className="block text-sm font-medium text-gray-700 mb-2">
              Arabic Title
            </label>
            <input
              type="text"
              id="title_ar"
              value={formData.title_ar}
              onChange={(e) => handleInputChange('title_ar', e.target.value)}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.title_ar ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="أدخل العنوان بالعربية"
              dir="rtl"
              disabled={isLoading}
            />
            {errors.title_ar && (
              <p className="mt-1 text-sm text-red-600">{errors.title_ar}</p>
            )}
          </div>

          {/* Icon Upload */}
          <div>
            <label htmlFor="icon" className="block text-sm font-medium text-gray-700 mb-2">
              أيقونة التصنيف
            </label>
            
            {/* Custom File Input */}
            <div className="relative">
              <input
                type="file"
                id="icon"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                disabled={isLoading}
              />
              <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 hover:border-blue-400 hover:bg-blue-50 ${
                  errors.icon 
                    ? 'border-red-300 bg-red-50' 
                    : 'border-gray-300 bg-gray-50'
                } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 mb-3 rounded-full bg-blue-100 flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    {iconFile ? 'تم اختيار ملف' : 'اضغط لاختيار صورة'}
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF حتى 5MB
                  </p>
                </div>
              </div>
            </div>
            
            {errors.icon && (
              <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.icon}
              </p>
            )}
            
            {/* Icon Preview */}
            {(iconPreview || formData.icon) && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-3">معاينة الأيقونة:</p>
                <div className="inline-flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                    <img
                      src={iconPreview || formData.icon}
                      alt="معاينة الأيقونة"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    <ImageIcon className="w-6 h-6 text-gray-400 hidden" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {iconFile ? iconFile.name : 'أيقونة موجودة'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {iconFile ? `${(iconFile.size / 1024 / 1024).toFixed(2)} MB` : 'من قاعدة البيانات'}
                    </p>
                  </div>
                  {iconFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setIconFile(null);
                        setIconPreview('');
                        setFormData(prev => ({ ...prev, icon: '' }));
                      }}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      disabled={isLoading}
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? 'جاري الحفظ...' : (category ? 'تحديث التصنيف' : 'إضافة التصنيف')}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CategoryForm;
