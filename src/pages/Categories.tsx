import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/UI/Card';
import Button from '@/components/UI/Button';
import PageHeader from '@/components/UI/PageHeader';
import { useApp } from '@/contexts/AppContext';
import CategoryForm from '@/components/CategoryForm';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { Category, CategoryFormData } from '@/types';
import { Plus, Edit, Trash2, Image as ImageIcon, Loader2, FolderOpen } from 'lucide-react';

const Categories: React.FC = () => {
  const { state, fetchCategories, createCategory, updateCategory, deleteCategory } = useApp();
  const { categories, categoriesLoading, categoriesError } = state;
  
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowForm(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleDeleteCategory = (categoryId: string) => {
    setDeleteCategoryId(categoryId);
  };

  const handleFormSubmit = async (data: CategoryFormData | FormData): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      let success = false;
      if (editingCategory) {
        success = await updateCategory(editingCategory.id, data);
      } else {
        success = await createCategory(data);
      }
      
      if (success) {
        setShowForm(false);
        setEditingCategory(null);
      }
      return success;
    } catch (error) {
      console.error('Error submitting category:', error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingCategory(null);
  };

  const handleConfirmDelete = async () => {
    if (deleteCategoryId) {
      setIsSubmitting(true);
      try {
        const success = await deleteCategory(deleteCategoryId);
        if (success) {
          setDeleteCategoryId(null);
        }
      } catch (error) {
        console.error('Error deleting category:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleCancelDelete = () => {
    setDeleteCategoryId(null);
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
          title="إدارة التصنيفات"
          subtitle="إدارة تصنيفات الكورسات والمحتوى التعليمي"
          right={(
            <Button 
              variant="inno"
              className="transition-all duration-300 animate-fade-in-up" 
              onClick={handleAddCategory}
              style={{ animationDelay: '0.8s' }}
            >
              <Plus className="w-5 h-5" />
              <span className="text-lg font-bold leading-normal">إضافة تصنيف جديد</span>
            </Button>
          )}
        >
          <div className="flex items-center gap-4 mt-4 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#797979' }}>
              <FolderOpen className="w-4 h-4" />
              <span>{categories.length} تصنيف</span>
            </div>
          </div>
        </PageHeader>

      {/* Error Message */}
      {categoriesError && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{categoriesError}</p>
        </div>
      )}

      {/* Loading State */}
      {categoriesLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">جاري تحميل التصنيفات...</span>
        </div>
      ) : (
        <>
      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
            <Card key={category.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-gray-100">
                      {category.icon ? (
                        <img
                          src={category.icon}
                          alt={category.title_ar}
                          className="w-8 h-8 object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <ImageIcon className="w-6 h-6 text-gray-400 hidden" />
                  </div>
                  <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{category.title_ar}</h3>
                      <p className="text-sm text-gray-600">{category.title_en}</p>
                      {category.courseCount !== undefined && (
                        <p className="text-sm text-gray-500">{category.courseCount} كورس</p>
                      )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => handleEditCategory(category)}
                    >
                    <Edit className="w-4 h-4" />
                    تعديل
                  </Button>
                    <Button 
                      size="sm" 
                      variant="ghostRed"
                      onClick={() => handleDeleteCategory(category.id)}
                    >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
            ))}
      </div>

          {/* Empty State */}
          {categories.length === 0 && !categoriesLoading && (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد تصنيفات</h3>
              <p className="text-gray-600 mb-4">ابدأ بإضافة تصنيف جديد للكورسات</p>
              <Button onClick={handleAddCategory} variant="inno" className="flex items-center gap-2 mx-auto">
                <Plus className="w-4 h-4" />
                إضافة تصنيف جديد
              </Button>
            </div>
          )}
        </>
      )}

      {/* Category Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-[#ADC7F4]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}>
          <div className="w-full max-w-2xl">
            <CategoryForm
              category={editingCategory}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              isLoading={isSubmitting}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={deleteCategoryId !== null}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message="هل أنت متأكد من حذف هذا التصنيف؟ لا يمكن التراجع عن هذا الإجراء."
        confirmText="حذف"
        cancelText="إلغاء"
        isLoading={isSubmitting}
        variant="danger"
      />
      </div>
    </>
  );
};

export default Categories;
