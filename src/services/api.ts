// API Service - Central API management
import { Course, User, Category, DashboardStats, PaginatedResponse, ApiResponse, Instructor, CreateInstructorData, UpdateInstructorData, CourseFormData, CourseModule, ModuleFormData, Lesson, LessonFormData, Student, StudentDetails, Payment, PaymentDetails, ChatConversation, ChatMessage, CreateConversationData, Cycle, CreateCycleData, UpdateCycleData, CourseCycleSummary } from '@/types';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://courses.api.inno-code.com/api';
const API_TIMEOUT = 30000; // 30 seconds

// API Response wrapper
class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders: Record<string, string> = {
    'Accept': 'application/json',
  };
  // Only set Content-Type for non-FormData requests
  if (options.body && !(options.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  // Add auth token if available
  const token = localStorage.getItem('token');
  console.log('🔑 Token from localStorage:', token ? `${token.substring(0, 20)}...` : 'No token found');
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
    console.log('🔑 Authorization header set:', `Bearer ${token.substring(0, 20)}...`);
  } else {
    console.log('⚠️ No token found, making request without authentication');
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

    console.log('🌐 Making fetch request:', {
      url,
      method: config.method || 'GET',
      headers: config.headers,
      body: config.body ? (config.body instanceof FormData ? 'FormData' : 'JSON') : 'None'
    });

    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    
    console.log('📡 Fetch response:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries())
    });

    if (!response.ok) {
      // Try to parse error message from response
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch (parseError) {
        // If we can't parse the error, use the default message
      }
      
      // Handle token expiration
      if (response.status === 401 || errorMessage.includes('Invalid token') || errorMessage.includes('Unauthorized')) {
        console.log('🚨 Token expired or invalid, clearing localStorage and redirecting to login');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Reload the page to trigger login
        window.location.reload();
      }
      
      throw new ApiError(response.status, errorMessage);
    }

    const data = await response.json();
    console.log('📊 Parsed response data:', data);
    return data;
  } catch (error) {
    console.error('🚨 apiRequest error details:', {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
      name: error instanceof Error ? error.name : 'Unknown',
      stack: error instanceof Error ? error.stack : undefined,
      url,
      method: config.method || 'GET'
    });
    
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(0, 'انتهت مهلة الطلب');
    }
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      throw new ApiError(0, 'فشل في الاتصال بالخادم - تحقق من اتصال الإنترنت');
    }
    throw new ApiError(0, 'خطأ في الاتصال بالخادم');
  }
}

// Auth API
export const authApi = {
  login: async (email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> => {
  try {
    console.log('🔐 Attempting login with:', { email, password: '***' });
    
    const response = await apiRequest<ApiResponse<{ user: User; token: string }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    console.log('✅ Login response:', response);

    // Store token for future requests - handle different response structures
    const token = response.data?.token || (response as any).token;
    if (token) {
      localStorage.setItem('token', token);
      console.log('🔑 Token stored successfully:', token.substring(0, 20) + '...');
    } else {
      console.log('⚠️ No token found in login response');
    }

    return response;
  } catch (error) {
    console.error('❌ Login error:', error);
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, 'خطأ في الاتصال بالخادم');
  }
  },

  logout: async (): Promise<ApiResponse<null>> => {
    // Mock implementation
    return {
      data: null,
      message: 'تم تسجيل الخروج بنجاح',
      success: true
    };
  },

  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    const user = localStorage.getItem('user');
    if (user) {
      return {
        data: JSON.parse(user),
        message: 'تم جلب بيانات المستخدم',
        success: true
      };
    }
    throw new ApiError(401, 'المستخدم غير مسجل دخول');
  }
};

// Test API connectivity
export const testApiConnection = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/courses/admin`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Accept': 'application/json'
      }
    });
    console.log('🔍 API Test Response:', response.status, response.statusText);
    return response.ok;
  } catch (error) {
    console.error('🔍 API Test Failed:', error);
    return false;
  }
};

// Courses API
export const coursesApi = {
  getAll: async (): Promise<ApiResponse<Course[]>> => {
    try {
      console.log('📚 Fetching all courses...');
      const response = await apiRequest<ApiResponse<Course[]>>('/courses/admin');
      console.log('✅ Courses fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching courses:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في جلب الكورسات');
    }
  },

  getById: async (id: string): Promise<ApiResponse<Course>> => {
    try {
      console.log(`🔎 Fetching course by ID: ${id}`);
      const response = await apiRequest<ApiResponse<Course>>(`/courses/admin/${id}`);
      console.log('✅ Course fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching course:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في جلب بيانات الكورس');
    }
  },

  getByCategory: async (categoryId: string): Promise<ApiResponse<Course[]>> => {
    try {
      console.log(`🏷️ Fetching courses by category: ${categoryId}`);
      const response = await apiRequest<ApiResponse<Course[]>>(`/courses/admin/${categoryId}/courses`);
      console.log('✅ Courses by category fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching courses by category:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في جلب كورسات التصنيف');
    }
  },

  create: async (courseData: CourseFormData): Promise<ApiResponse<Course>> => {
    try {
      console.log('➕ Creating new course:', courseData);
      
      // Calculate final price and saved amount based on discountPrice only
      const hasDiscount = (courseData.discountPrice || 0) > 0;
      const finalPrice = hasDiscount ? (courseData.discountPrice || 0) : courseData.price;
      const savedAmount = hasDiscount ? Math.max(0, courseData.price - (courseData.discountPrice || 0)) : 0;

      // If image is a File, send FormData, otherwise JSON
      let response: ApiResponse<Course>
      if (courseData.image && courseData.image instanceof File) {
        const fd = new FormData();
        fd.append('id', courseData.id!);
        fd.append('title_en', courseData.title_en);
        fd.append('title_ar', courseData.title_ar);
        fd.append('description_en', courseData.description_en);
        fd.append('description_ar', courseData.description_ar);
        fd.append('price', String(courseData.price));
        fd.append('discountPrice', String(courseData.discountPrice || 0));
        // do NOT send hasDiscount explicitly
        fd.append('isActive', String(Boolean(courseData.isActive)));
        fd.append('instructorId', courseData.instructorId);
        fd.append('categoryId', courseData.categoryId);
        // Convert tags from string[] to Tag[] format for API
        const tagsForApi = (courseData.tags || []).map(tag => {
          const [nameEn, nameAr] = tag.split('|');
          return { name_en: nameEn, name_ar: nameAr };
        });
        fd.append('tags', JSON.stringify(tagsForApi));
        fd.append('finalPrice', String(finalPrice));
        fd.append('savedAmount', String(savedAmount));
        fd.append('image', courseData.image);

        console.log('📤 Sending FormData payload');
        response = await apiRequest<ApiResponse<Course>>('/courses/admin', {
          method: 'POST',
          body: fd
        });
      } else {
        const payload = {
          id: courseData.id!,
          title_en: courseData.title_en,
          title_ar: courseData.title_ar,
          description_en: courseData.description_en,
          description_ar: courseData.description_ar,
          price: courseData.price,
          discountPrice: courseData.discountPrice || 0,
          // do NOT send hasDiscount explicitly
          isActive: Boolean(courseData.isActive),
          instructorId: courseData.instructorId,
          categoryId: courseData.categoryId,
          // Convert tags from string[] to Tag[] format for API
          tags: (courseData.tags || []).map(tag => {
            const [nameEn, nameAr] = tag.split('|');
            return { name_en: nameEn, name_ar: nameAr };
          }),
          finalPrice: finalPrice,
          savedAmount: savedAmount
        };
        console.log('📤 Sending JSON payload:', payload);
        response = await apiRequest<ApiResponse<Course>>('/courses/admin', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      
      console.log('✅ Course created successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error creating course:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في إنشاء الكورس');
    }
  },

  update: async (id: string, courseData: CourseFormData): Promise<ApiResponse<Course>> => {
    try {
      console.log(`✏️ Updating course ${id}:`, courseData);
      
      const hasDiscount = (courseData.discountPrice || 0) > 0;
      const finalPrice = hasDiscount ? (courseData.discountPrice || 0) : courseData.price;
      const savedAmount = hasDiscount ? Math.max(0, courseData.price - (courseData.discountPrice || 0)) : 0;

      let response: ApiResponse<Course>
      if (courseData.image && courseData.image instanceof File) {
        const fd = new FormData();
        fd.append('id', courseData.id!);
        fd.append('title_en', courseData.title_en);
        fd.append('title_ar', courseData.title_ar);
        fd.append('description_en', courseData.description_en);
        fd.append('description_ar', courseData.description_ar);
        fd.append('price', String(courseData.price));
        fd.append('discountPrice', String(courseData.discountPrice || 0));
        // do NOT send hasDiscount explicitly
        fd.append('isActive', String(Boolean(courseData.isActive)));
        fd.append('instructorId', courseData.instructorId);
        fd.append('categoryId', courseData.categoryId);
        // Convert tags from string[] to Tag[] format for API
        const tagsForApi = (courseData.tags || []).map(tag => {
          const [nameEn, nameAr] = tag.split('|');
          return { name_en: nameEn, name_ar: nameAr };
        });
        fd.append('tags', JSON.stringify(tagsForApi));
        fd.append('finalPrice', String(finalPrice));
        fd.append('savedAmount', String(savedAmount));
        fd.append('image', courseData.image);

        console.log('📤 Sending FormData update');
        response = await apiRequest<ApiResponse<Course>>(`/courses/admin/${id}`, {
          method: 'PATCH',
          body: fd
        });
      } else {
        const payload = {
          id: courseData.id!,
          title_en: courseData.title_en,
          title_ar: courseData.title_ar,
          description_en: courseData.description_en,
          description_ar: courseData.description_ar,
          price: courseData.price,
          discountPrice: courseData.discountPrice || 0,
          // do NOT send hasDiscount explicitly
          isActive: Boolean(courseData.isActive),
          instructorId: courseData.instructorId,
          categoryId: courseData.categoryId,
          // Convert tags from string[] to Tag[] format for API
          tags: (courseData.tags || []).map(tag => {
            const [nameEn, nameAr] = tag.split('|');
            return { name_en: nameEn, name_ar: nameAr };
          }),
          finalPrice: finalPrice,
          savedAmount: savedAmount
        };
        console.log('📤 Sending JSON update payload:', payload);
        response = await apiRequest<ApiResponse<Course>>(`/courses/admin/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
      }
      
      console.log('✅ Course updated successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error updating course:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في تحديث الكورس');
    }
  },

  delete: async (courseId: string): Promise<ApiResponse<null>> => {
    try {
      console.log(`🗑️ Deleting course: ${courseId}`);
      const response = await apiRequest<ApiResponse<null>>(`/courses/admin/${courseId}`, {
        method: 'DELETE'
      });
      console.log('✅ Course deleted successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error deleting course:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في حذف الكورس');
    }
  }
};

// Modules API
export const modulesApi = {
  create: async (data: ModuleFormData): Promise<ApiResponse<{ module: CourseModule }>> => {
    try {
      const response = await apiRequest<ApiResponse<{ module: CourseModule }>>('/modules/admin', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      return response;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في إنشاء الوحدة');
    }
  },
  update: async (id: string, data: Partial<ModuleFormData>): Promise<ApiResponse<{ module: CourseModule }>> => {
    try {
      const response = await apiRequest<ApiResponse<{ module: CourseModule }>>(`/modules/admin/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      });
      return response;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في تحديث الوحدة');
    }
  },
  getById: async (id: string): Promise<ApiResponse<{ module: CourseModule }>> => {
    try {
      return await apiRequest<ApiResponse<{ module: CourseModule }>>(`/modules/admin/${id}`);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب بيانات الوحدة');
    }
  },
  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      console.log(`🗑️ Deleting module: ${id}`);
      const response = await apiRequest<ApiResponse<{ message: string }>>(`/modules/admin/${id}`, { method: 'DELETE' });
      console.log('✅ Module deleted successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error deleting module:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في حذف الوحدة');
    }
  }
};

// Lessons API
export const lessonsApi = {
  create: async (data: LessonFormData): Promise<ApiResponse<{ lesson: Lesson }>> => {
    try {
      return await apiRequest<ApiResponse<{ lesson: Lesson }>>('/lessons/admin', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في إنشاء الدرس');
    }
  },
  update: async (id: string, data: Partial<LessonFormData>): Promise<ApiResponse<{ lesson: Lesson }>> => {
    try {
      return await apiRequest<ApiResponse<{ lesson: Lesson }>>(`/lessons/admin/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في تحديث الدرس');
    }
  },
  getById: async (id: string): Promise<ApiResponse<{ lesson: Lesson }>> => {
    try {
      return await apiRequest<ApiResponse<{ lesson: Lesson }>>(`/lessons/admin/${id}`);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب بيانات الدرس');
    }
  },
  getByModule: async (moduleId: string): Promise<ApiResponse<{ lessons: Lesson[] }>> => {
    try {
      return await apiRequest<ApiResponse<{ lessons: Lesson[] }>>(`/lessons/admin/module/${moduleId}`);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب دروس الوحدة');
    }
  },
  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      return await apiRequest<ApiResponse<{ message: string }>>(`/lessons/admin/${id}`, { method: 'DELETE' });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في حذف الدرس');
    }
  }
};

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    // Mock implementation
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const stats: DashboardStats = {
      totalCourses: 24,
      totalStudents: 1250,
      totalRevenue: 45600,
      activeCourses: 18,
      recentCourses: [], // Will be populated by coursesApi
      topCategories: [
        { id: '1', title_en: 'Web Development', title_ar: 'تطوير الويب', icon: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=WD', courseCount: 12, createdAt: '2024-01-01T00:00:00.000Z' },
        { id: '2', title_en: 'Artificial Intelligence', title_ar: 'الذكاء الاصطناعي', icon: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=AI', courseCount: 8, createdAt: '2024-01-02T00:00:00.000Z' },
        { id: '3', title_en: 'Mobile Development', title_ar: 'تطوير التطبيقات', icon: 'https://via.placeholder.com/40x40/10b981/ffffff?text=MD', courseCount: 4, createdAt: '2024-01-03T00:00:00.000Z' }
      ]
    };

    return {
      data: stats,
      message: 'تم جلب الإحصائيات',
      success: true
    };
  }
};

// Categories API
export const categoriesApi = {
  getAll: async (): Promise<ApiResponse<Category[]>> => {
    try {
      console.log('📂 Fetching all categories...');
      const response = await apiRequest<ApiResponse<Category[]>>('/categories/admin');
      console.log('✅ Categories fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في جلب التصنيفات');
    }
  },

  create: async (categoryData: FormData | { title_en: string; title_ar: string; icon: string }): Promise<ApiResponse<Category>> => {
    try {
      console.log('➕ Creating new category:', categoryData);
      
      const response = await apiRequest<ApiResponse<Category>>('/categories/admin', {
        method: 'POST',
        body: (categoryData instanceof FormData) ? categoryData : JSON.stringify(categoryData)
      });
      console.log('✅ Category created successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error creating category:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في إنشاء التصنيف');
    }
  },

  update: async (id: string, categoryData: FormData | { title_en: string; title_ar: string; icon: string }): Promise<ApiResponse<Category>> => {
    try {
      console.log(`✏️ Updating category ${id}:`, categoryData);
      
      const response = await apiRequest<ApiResponse<Category>>(`/categories/admin/${id}`, {
        method: 'PATCH',
        body: (categoryData instanceof FormData) ? categoryData : JSON.stringify(categoryData)
      });
      console.log('✅ Category updated successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error updating category:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في تحديث التصنيف');
    }
  },

  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      console.log(`🗑️ Deleting category with ID: ${id}`);
      const response = await apiRequest<ApiResponse<{ message: string }>>(`/categories/admin/${id}`, {
        method: 'DELETE'
      });
      console.log('✅ Category deleted successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error deleting category:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في حذف التصنيف');
    }
  }
};

// Users API
export const usersApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    role?: string;
    search?: string;
  }): Promise<PaginatedResponse<User>> => {
    // Mock implementation
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockUsers: User[] = [
      {
        id: '1',
        name: 'أحمد محمد',
        email: 'ahmed@example.com',
        role: 'admin',
        createdAt: new Date('2024-01-01'),
        lastLogin: new Date()
      },
      {
        id: '2',
        name: 'سارة أحمد',
        email: 'sara@example.com',
        role: 'instructor',
        createdAt: new Date('2024-01-05'),
        lastLogin: new Date()
      },
      {
        id: '3',
        name: 'محمد علي',
        email: 'mohamed@example.com',
        role: 'instructor',
        createdAt: new Date('2024-01-10'),
        lastLogin: new Date()
      }
    ];

    // Apply filters
    let filteredUsers = mockUsers;
    
    if (params?.search) {
      filteredUsers = filteredUsers.filter(user =>
        user.name.toLowerCase().includes(params.search!.toLowerCase()) ||
        user.email.toLowerCase().includes(params.search!.toLowerCase())
      );
    }
    
    if (params?.role) {
      filteredUsers = filteredUsers.filter(user => user.role === params.role);
    }

    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    return {
      data: paginatedUsers,
      total: filteredUsers.length,
      page,
      limit,
      totalPages: Math.ceil(filteredUsers.length / limit)
    };
  }
};

// Students API
export const studentsApi = {
  getAll: async (): Promise<ApiResponse<Student[]>> => {
    try {
      return await apiRequest<ApiResponse<Student[]>>('/auth/students');
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب الطلاب');
    }
  },
  getById: async (id: string): Promise<ApiResponse<StudentDetails>> => {
    try {
      return await apiRequest<ApiResponse<StudentDetails>>(`/auth/students/${id}`);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب بيانات الطالب');
    }
  }
};

// Instructors API
export const instructorsApi = {
  // Get all instructors
  getAll: async (): Promise<ApiResponse<Instructor[]>> => {
    try {
      console.log('👥 Fetching all instructors...');
      const response = await apiRequest<ApiResponse<Instructor[]>>('/auth/instructors');
      console.log('✅ Instructors fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching instructors:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في جلب المدربين');
    }
  },


  // Get instructor by ID
  getById: async (id: string): Promise<ApiResponse<Instructor>> => {
    try {
      console.log(`👤 Fetching instructor with ID: ${id}`);
      const response = await apiRequest<ApiResponse<Instructor>>(`/auth/instructor/${id}`);
      console.log('✅ Instructor fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching instructor:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في جلب بيانات المدرب');
    }
  },

  // Create new instructor
  create: async (data: CreateInstructorData): Promise<ApiResponse<Instructor>> => {
    try {
      console.log('➕ Creating new instructor:', { ...data, password: '***' });
      const response = await apiRequest<any>('/auth/create-instructor', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      
      console.log('✅ Instructor created successfully - Full response:', JSON.stringify(response, null, 2));
      
      // Transform response: {message, user, token} -> {success, data}
      const transformedResponse: ApiResponse<Instructor> = {
        success: true,
        message: response.message || 'Instructor created successfully',
        data: response.user
      };
      
      console.log('✅ Transformed create response:', transformedResponse);
      return transformedResponse;
    } catch (error) {
      console.error('❌ Error creating instructor:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في إنشاء المدرب');
    }
  },

  update: async (id: string, data: UpdateInstructorData): Promise<ApiResponse<Instructor>> => {
    try {
      // Prepare body: remove undefined/empty password so backend doesn't get empty string
      const payload: Record<string, unknown> = { ...data };
      if (payload.password === undefined || payload.password === '' ) {
        delete payload.password;
      }
      console.log('🔧 Update payload:', payload);
      console.log('🔧 payload:', id);
      console.log(`✏️ Updating instructor ${id}:`, { ...payload, password: payload.password ? '***' : undefined });

      // Try PATCH first
      try {
        const response = await apiRequest<any>(`/auth/instructor/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        console.log('🔧 PATCH Response:', response);
        console.log('✅ Instructor updated successfully - Full response (PATCH):', JSON.stringify(response, null, 2));
        let transformedResponse: ApiResponse<Instructor> = {
          success: true,
          message: response.message || 'Instructor updated successfully',
          data: response.instructor
        };
        // Ensure createdAt exists; if missing fetch full record
        if (!transformedResponse.data?.createdAt) {
          console.log('ℹ️ createdAt missing after update (PATCH). Fetching full instructor...');
          const full = await apiRequest<ApiResponse<Instructor>>(`/auth/instructor/${id}`);
          transformedResponse = {
            success: true,
            message: transformedResponse.message,
            data: full.data
          };
        }
        console.log('✅ Transformed update response (PATCH):', transformedResponse);
        return transformedResponse;
      } catch (patchError) {
        console.warn('⚠️ PATCH failed, will try POST with X-HTTP-Method-Override=PATCH (possible CORS/method block):', patchError);

        // Fallback: POST + Method Override (for environments blocking PATCH in CORS)
        const response = await apiRequest<any>(`/auth/instructor/${id}`, {
          method: 'POST',
          headers: {
            'X-HTTP-Method-Override': 'PATCH'
          },
          body: JSON.stringify(payload)
        });
        console.log('✅ Instructor updated successfully - Full response (POST override):', JSON.stringify(response, null, 2));
        let transformedResponse: ApiResponse<Instructor> = {
          success: true,
          message: response.message || 'Instructor updated successfully',
          data: response.instructor
        };
        if (!transformedResponse.data?.createdAt) {
          console.log('ℹ️ createdAt missing after update (POST override). Fetching full instructor...');
          const full = await apiRequest<ApiResponse<Instructor>>(`/auth/instructor/${id}`);
          transformedResponse = {
            success: true,
            message: transformedResponse.message,
            data: full.data
          };
        }
        console.log('✅ Transformed update response (POST override):', transformedResponse);
        return transformedResponse;
      }
    } catch (error) {
      console.error('❌ Error updating instructor:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في تحديث بيانات المدرب');
    }
  },

 
 
  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      console.log(`🗑️ Deleting instructor with ID: ${id}`);
      const response = await apiRequest<any>(`/auth/instructor/${id}`, {
        method: 'DELETE'
      });
      
      console.log('✅ Instructor deleted successfully - Full response:', JSON.stringify(response, null, 2));
      
      // Transform response: {message, id} -> {success, data}
      const transformedResponse: ApiResponse<{ message: string }> = {
        success: true,
        message: response.message || 'Instructor deleted successfully',
        data: { message: response.message || 'Instructor deleted successfully' }
      };
      
      console.log('✅ Transformed delete response:', transformedResponse);
      return transformedResponse;
    } catch (error) {
      console.error('❌ Error deleting instructor:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'خطأ في حذف المدرب');
    }
  }
};

// Export all APIs
export const paymentsApi = {
  getAll: async (): Promise<ApiResponse<Payment[]>> => {
    try {
      return await apiRequest<ApiResponse<Payment[]>>('/payment/all-payments');
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب المدفوعات');
    }
  },
  getById: async (id: string): Promise<ApiResponse<PaymentDetails>> => {
    try {
      return await apiRequest<ApiResponse<PaymentDetails>>(`/payment/${id}`);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب تفاصيل الدفع');
    }
  },
};

// Chat API
export const chatApi = {
  // إنشاء محادثة جديدة
  createConversation: async (data: CreateConversationData): Promise<any> => {
    try {
      console.log('💬 Creating new conversation:', data);
      const response = await apiRequest<any>('/conversations', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      console.log('✅ Conversation created successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error creating conversation:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في إنشاء المحادثة');
    }
  },

  // جلب محادثات الأدمن
  getAdminConversations: async (): Promise<any> => {
    try {
      console.log('💬 Fetching admin conversations...');
      const response = await apiRequest<any>('/conversations/admin');
      console.log('✅ Admin conversations fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching admin conversations:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب محادثات الأدمن');
    }
  },

  // جلب محادثات المستخدم
  getUserConversations: async (userId: string): Promise<ApiResponse<ChatConversation[]>> => {
    try {
      console.log(`💬 Fetching conversations for user: ${userId}`);
      const response = await apiRequest<ApiResponse<ChatConversation[]>>(`/conversations/user/${userId}`);
      console.log('✅ User conversations fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching user conversations:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب محادثات المستخدم');
    }
  },

  // جلب رسائل محادثة معينة
  getConversationMessages: async (conversationId: string): Promise<ApiResponse<ChatMessage[]>> => {
    try {
      console.log(`💬 Fetching messages for conversation: ${conversationId}`);
      const response = await apiRequest<ApiResponse<ChatMessage[]>>(`/conversations/${conversationId}/messages`);
      console.log('✅ Conversation messages fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching conversation messages:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في جلب رسائل المحادثة');
    }
  },

  // إرسال رسالة جديدة
  sendMessage: async (conversationId: string, content: string): Promise<ApiResponse<ChatMessage>> => {
    try {
      console.log(`💬 Sending message to conversation: ${conversationId}`);
      const response = await apiRequest<ApiResponse<ChatMessage>>(`/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });
      console.log('✅ Message sent successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error sending message:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في إرسال الرسالة');
    }
  },

  // تحديث حالة قراءة الرسائل
  markMessagesAsRead: async (conversationId: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      console.log(`💬 Marking messages as read for conversation: ${conversationId}`);
      const response = await apiRequest<ApiResponse<{ message: string }>>(`/conversations/${conversationId}/read`, {
        method: 'PATCH'
      });
      console.log('✅ Messages marked as read successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error marking messages as read:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError(0, 'خطأ في تحديث حالة القراءة');
    }
  }
};

// Cycles API
export const cyclesApi = {
  // إنشاء دورة جديدة
  create: async (data: CreateCycleData): Promise<ApiResponse<Cycle>> => {
    try {
      console.log('🌀 Creating new cycle:', data)
      const response = await apiRequest<ApiResponse<Cycle>>('/cycles/admin', {
        method: 'POST',
        body: JSON.stringify(data)
      })
      console.log('✅ Cycle created successfully:', response)
      return response
    } catch (error) {
      console.error('❌ Error creating cycle:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في إنشاء الدورة')
    }
  },

  // جلب جميع الدورات
  getAll: async (): Promise<Cycle[]> => {
    try {
      console.log('🌀 Fetching all cycles...')
      const response = await apiRequest<Cycle[]>('/cycles/admin')
      console.log('✅ Cycles fetched successfully:', response)
      return response
    } catch (error) {
      console.error('❌ Error fetching cycles:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في جلب الدورات')
    }
  },

  // تحديث دورة
  update: async (id: string, data: UpdateCycleData): Promise<ApiResponse<Cycle>> => {
    try {
      console.log(`🌀 Updating cycle ${id}:`, data)
      const response = await apiRequest<ApiResponse<Cycle>>(`/cycles/admin/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      })
      console.log('✅ Cycle updated successfully:', response)
      return response
    } catch (error) {
      console.error('❌ Error updating cycle:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في تحديث الدورة')
    }
  },

  // حذف دورة
  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      console.log(`🗑️ Deleting cycle ${id}`)
      const response = await apiRequest<ApiResponse<{ message: string }>>(`/cycles/admin/${id}`, {
        method: 'DELETE'
      })
      console.log('✅ Cycle deleted successfully:', response)
      return response
    } catch (error) {
      console.error('❌ Error deleting cycle:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في حذف الدورة')
    }
  },

  // جلب كورسات حسب حالة الدورة
  getCoursesByStatus: async (status: 'UPCOMING' | 'CURRENT' | 'PAST'): Promise<CourseCycleSummary[]> => {
    try {
      console.log(`🌀 Fetching courses by cycle status: ${status}`)
      const response = await apiRequest<CourseCycleSummary[]>(`/cycles/admin/status/${status}`)
      console.log('✅ Courses by cycle status fetched:', response)
      return response
    } catch (error) {
      console.error('❌ Error fetching courses by cycle status:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في جلب كورسات الدورات حسب الحالة')
    }
  },

  // جلب كورسات دورة معينة
  getCycleCourses: async (cycleId: string): Promise<CourseCycleSummary[]> => {
    try {
      console.log(`🌀 Fetching courses for cycle: ${cycleId}`)
      const response = await apiRequest<CourseCycleSummary[]>(`/cycles/admin/${cycleId}/courses`)
      console.log('✅ Cycle courses fetched:', response)
      return response
    } catch (error) {
      console.error('❌ Error fetching cycle courses:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في جلب كورسات الدورة')
    }
  }
}

// Notifications API
export const notificationsApi = {
  // حفظ أو تحديث FCM Token للمستخدم
  saveDeviceToken: async (fcmToken: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      console.log('📱 Saving FCM Device Token...')
      const response = await apiRequest<ApiResponse<{ message: string }>>('/notifications/device-token', {
        method: 'PATCH',
        body: JSON.stringify({ fcmToken })
      })
      console.log('✅ Device token saved successfully:', response)
      return response
    } catch (error) {
      console.error('❌ Error saving device token:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في حفظ رمز الجهاز')
    }
  },

  // إرسال إشعار (Admin only)
  sendNotification: async (data: {
    type: 'general' | 'course' | 'student' | 'scheduled'
    notification: {
      title: string
      body: string
      image?: string
      url?: string
      data?: any
    }
    targetIds?: string[]
    scheduledAt?: Date
  }): Promise<ApiResponse<{ message: string }>> => {
    try {
      console.log('🔔 Sending notification:', data)
      const response = await apiRequest<ApiResponse<{ message: string }>>('/notifications/send', {
        method: 'POST',
        body: JSON.stringify(data)
      })
      console.log('✅ Notification sent successfully:', response)
      return response
    } catch (error) {
      console.error('❌ Error sending notification:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في إرسال الإشعار')
    }
  },

  // جلب إشعارات الأدمن
  getAdminNotifications: async (): Promise<any> => {
    try {
      console.log('🔔 Fetching admin notifications...')
      const response = await apiRequest<any>('/notifications/admin')
      console.log('✅ Admin notifications fetched successfully:', response)
      return response
    } catch (error) {
      console.error('❌ Error fetching admin notifications:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في جلب الإشعارات')
    }
  },

  // تعليم الإشعار كمقروء
  markAsRead: async (notificationId: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      console.log('🔔 Marking notification as read:', notificationId)
      const response = await apiRequest<ApiResponse<{ message: string }>>(`/notifications/admin/${notificationId}/read`, {
        method: 'PATCH'
      })
      console.log('✅ Notification marked as read successfully:', response)
      return response
    } catch (error) {
      console.error('❌ Error marking notification as read:', error)
      if (error instanceof ApiError) throw error
      throw new ApiError(0, 'خطأ في تحديث حالة الإشعار')
    }
  }
}

export const api = {
  auth: authApi,
  courses: coursesApi,
  modules: modulesApi,
  lessons: lessonsApi,
  dashboard: dashboardApi,
  categories: categoriesApi,
  users: usersApi,
  instructors: instructorsApi,
  payments: paymentsApi,
  chat: chatApi,
  cycles: cyclesApi,
  notifications: notificationsApi,
};

export default api;
