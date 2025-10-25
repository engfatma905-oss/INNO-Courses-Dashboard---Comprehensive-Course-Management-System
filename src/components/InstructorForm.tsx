import React, { useState, useEffect } from 'react';
import Button from '@/components/UI/Button';
import { Card } from '@/components/UI/Card';
import { X, User, Mail, Phone, Lock, Save, Loader2 } from 'lucide-react';
import { CreateInstructorData, UpdateInstructorData, Instructor } from '@/types';

interface InstructorFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateInstructorData | UpdateInstructorData) => Promise<boolean>;
  instructor?: Instructor | null;
  isLoading?: boolean;
}

const InstructorForm: React.FC<InstructorFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  instructor,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState<CreateInstructorData | UpdateInstructorData>({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when instructor changes or form opens/closes
  useEffect(() => {
    if (isOpen) {
      if (instructor) {
        setFormData({
          name: instructor.name,
          email: instructor.email,
          phone: instructor.phone,
          password: '', // Password is not pre-filled for security reasons
        });
      } else {
        setFormData({
          name: '',
          email: '',
          phone: '',
          password: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, instructor]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name) newErrors.name = 'الاسم مطلوب';
    if (!formData.email) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'صيغة البريد الإلكتروني غير صحيحة';
    }
    if (!formData.phone) {
      newErrors.phone = 'رقم الهاتف مطلوب';
    } else if (!/^\d{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'رقم الهاتف يجب أن يكون بين 10 و 15 رقماً';
    }
    // Password validation
    if (!instructor && !formData.password) { // Password is required only for new instructors
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    // Prepare data for submission
    const submitData = instructor
      ? { ...formData } as UpdateInstructorData
      : { ...formData } as CreateInstructorData;

    // For updates, if password is empty, don't send it (keep current password)
    if (instructor) {
      if (!formData.password || formData.password.trim() === '') {
        delete(submitData as UpdateInstructorData).password;
      }
    }

    console.log('📝 InstructorForm: Submitting data:', submitData);
    console.log('📝 InstructorForm: Is editing:', !!instructor);
    console.log('📝 InstructorForm: Instructor ID:', instructor?.id);

    const success = await onSubmit(submitData);
    if (success) {
      onClose();
    } else {
      setErrors(prev => ({ ...prev, general: 'فشل في حفظ بيانات المدرب. يرجى المحاولة مرة أخرى.' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {instructor ? 'تعديل المدرب' : 'إضافة مدرب جديد'}
            </h2>
            <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
              <X className="w-5 h-5 text-gray-500" />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{errors.general}</p>
              </div>
            )}

            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                الاسم الكامل
              </label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleChange}
                  className={`w-full pr-10 pl-4 py-2 border ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                  placeholder="اسم المدرب"
                  disabled={isLoading}
                />
              </div>
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleChange}
                  className={`w-full pr-10 pl-4 py-2 border ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                  placeholder="example@example.com"
                  disabled={isLoading}
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Phone Field */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                رقم الهاتف
              </label>
              <div className="relative">
                <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  className={`w-full pr-10 pl-4 py-2 border ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                  placeholder="01XXXXXXXXX"
                  disabled={isLoading}
                />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                كلمة المرور {instructor && <span className="text-gray-500">(اختياري للتحديث)</span>}
              </label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password || ''}
                  onChange={handleChange}
                  className={`w-full pr-10 pl-4 py-2 border ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                  placeholder={instructor ? "اتركه فارغاً للحفاظ على كلمة المرور الحالية" : "********"}
                  disabled={isLoading}
                />
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full flex items-center justify-center gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {instructor ? 'حفظ التعديلات' : 'إضافة المدرب'}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default InstructorForm;
