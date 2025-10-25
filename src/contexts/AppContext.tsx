import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Course, User, Category, DashboardStats, Instructor, CreateInstructorData, UpdateInstructorData, CategoryFormData, CourseFormData, CourseModule, ModuleFormData, Lesson, LessonFormData, Student, StudentDetails, Payment, PaymentDetails } from '@/types';
import { api, studentsApi } from '@/services/api';

// State interface
interface AppState {
  // Auth state
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Courses state
  courses: Course[];
  coursesLoading: boolean;
  coursesError: string | null;
  
  // Categories state
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  
  // Instructors state
  instructors: Instructor[];
  instructorsLoading: boolean;
  instructorsError: string | null;
  
  // Dashboard state
  dashboardStats: DashboardStats | null;
  dashboardLoading: boolean;
  
  // UI state
  sidebarCollapsed: boolean;
  // Students state
  students: Student[];
  studentsLoading: boolean;
  studentsError: string | null;
  paymentsError: string | null;
  payments: Payment[];
  paymentsLoading: boolean;
}

// Action types
type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'SET_COURSES'; payload: Course[] }
  | { type: 'SET_COURSES_LOADING'; payload: boolean }
  | { type: 'SET_COURSES_ERROR'; payload: string | null }
  | { type: 'ADD_COURSE'; payload: Course }
  | { type: 'UPDATE_COURSE'; payload: Course }
  | { type: 'DELETE_COURSE'; payload: string }
  | { type: 'SET_CATEGORIES'; payload: Category[] }
  | { type: 'SET_CATEGORIES_LOADING'; payload: boolean }
  | { type: 'SET_CATEGORIES_ERROR'; payload: string | null }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'SET_INSTRUCTORS'; payload: Instructor[] }
  | { type: 'SET_INSTRUCTORS_LOADING'; payload: boolean }
  | { type: 'SET_INSTRUCTORS_ERROR'; payload: string | null }
  | { type: 'ADD_INSTRUCTOR'; payload: Instructor }
  | { type: 'UPDATE_INSTRUCTOR'; payload: Instructor }
  | { type: 'DELETE_INSTRUCTOR'; payload: string }
  | { type: 'SET_DASHBOARD_STATS'; payload: DashboardStats }
  | { type: 'SET_DASHBOARD_LOADING'; payload: boolean }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_STUDENTS'; payload: Student[] }
  | { type: 'SET_STUDENTS_LOADING'; payload: boolean }
  | { type: 'SET_STUDENTS_ERROR'; payload: string | null }
  | { type: 'SET_PAYMENTS'; payload: Payment[] }
  | { type: 'SET_PAYMENTS_LOADING'; payload: boolean }
  | { type: 'SET_PAYMENTS_ERROR'; payload: string | null };

// Initial state
const initialState: AppState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  courses: [],
  coursesLoading: false,
  coursesError: null,
  categories: [],
  categoriesLoading: false,
  categoriesError: null,
  instructors: [],
  instructorsLoading: false,
  instructorsError: null,
  dashboardStats: null,
  dashboardLoading: false,
  sidebarCollapsed: false,
  students: [],
  studentsLoading: false,
  studentsError: null,
  payments: [],
  paymentsLoading: false,
  paymentsError: null
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    
    case 'SET_COURSES':
      return { ...state, courses: action.payload };
    
    case 'SET_COURSES_LOADING':
      return { ...state, coursesLoading: action.payload };
    
    case 'SET_COURSES_ERROR':
      return { ...state, coursesError: action.payload };
    
    case 'ADD_COURSE':
      return { ...state, courses: [...state.courses, action.payload] };
    
    case 'UPDATE_COURSE':
      console.log('🔄 UPDATE_COURSE reducer called with payload:', action.payload);
      console.log('🔄 Current courses count:', state.courses.length);
      const updatedCourses = state.courses.map(course =>
        course.id === action.payload.id ? action.payload : course
      );
      console.log('🔄 Updated courses count:', updatedCourses.length);
      return {
        ...state,
        courses: updatedCourses
      };
    
    case 'DELETE_COURSE':
      return {
        ...state,
        courses: state.courses.filter(course => course.id !== action.payload)
      };
    
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    
    case 'SET_CATEGORIES_LOADING':
      return { ...state, categoriesLoading: action.payload };
    
    case 'SET_CATEGORIES_ERROR':
      return { ...state, categoriesError: action.payload };
    
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    
    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map(category =>
          category.id === action.payload.id ? action.payload : category
        )
      };
    
    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter(category => category.id !== action.payload)
      };
    
    case 'SET_INSTRUCTORS':
      return { ...state, instructors: action.payload };
    
    case 'SET_INSTRUCTORS_LOADING':
      return { ...state, instructorsLoading: action.payload };
    
    case 'SET_INSTRUCTORS_ERROR':
      return { ...state, instructorsError: action.payload };
    
    case 'ADD_INSTRUCTOR':
      return { ...state, instructors: [...state.instructors, action.payload] };
    
    case 'UPDATE_INSTRUCTOR':
      return {
        ...state,
        instructors: state.instructors.map(instructor =>
          instructor.id === action.payload.id ? action.payload : instructor
        )
      };
    
    case 'DELETE_INSTRUCTOR':
      return {
        ...state,
        instructors: state.instructors.filter(instructor => instructor.id !== action.payload)
      };
    
    case 'SET_DASHBOARD_STATS':
      return { ...state, dashboardStats: action.payload };
    
    case 'SET_DASHBOARD_LOADING':
      return { ...state, dashboardLoading: action.payload };
    
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    
    case 'SET_STUDENTS':
      return { ...state, students: action.payload };
    case 'SET_STUDENTS_LOADING':
      return { ...state, studentsLoading: action.payload };
    case 'SET_STUDENTS_ERROR':
      return { ...state, studentsError: action.payload };
    case 'SET_PAYMENTS':
      return { ...state, payments: action.payload };
    case 'SET_PAYMENTS_LOADING':
      return { ...state, paymentsLoading: action.payload };
    case 'SET_PAYMENTS_ERROR':
      return { ...state, paymentsError: action.payload };
    
    default:
      return state;
  }
}

// Context interface
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  
  // Auth actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  
  // Courses actions
  fetchCourses: () => Promise<void>;
  fetchCourseById: (id: string) => Promise<Course | null>;
  fetchCoursesByCategory: (categoryId: string) => Promise<Course[]>;
  createCourse: (courseData: CourseFormData) => Promise<boolean>;
  updateCourse: (id: string, courseData: CourseFormData) => Promise<boolean>;
  deleteCourse: (id: string) => Promise<boolean>;
  
  // Categories actions
  fetchCategories: () => Promise<void>;
  createCategory: (categoryData: CategoryFormData | FormData) => Promise<boolean>;
  updateCategory: (id: string, categoryData: CategoryFormData | FormData) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
  
  // Instructors actions
  fetchInstructors: () => Promise<void>;
  createInstructor: (instructorData: CreateInstructorData) => Promise<boolean>;
  updateInstructor: (id: string, instructorData: UpdateInstructorData) => Promise<boolean>;
  deleteInstructor: (id: string) => Promise<boolean>;
  
  // Dashboard actions
  fetchDashboardStats: () => Promise<void>;
  
  // Students
  fetchStudents: () => Promise<void>;
  fetchStudentById: (id: string) => Promise<StudentDetails | null>;
  
  // Payments
  fetchPayments: () => Promise<void>;
  fetchPaymentById: (id: string) => Promise<PaymentDetails | null>;
  
  // Modules actions (thin wrappers)
  createModule: (data: ModuleFormData) => Promise<CourseModule | null>;
  updateModule: (id: string, data: Partial<ModuleFormData>) => Promise<CourseModule | null>;
  getModuleById: (id: string) => Promise<CourseModule | null>;
  deleteModule: (id: string) => Promise<boolean>;
  
  // Lessons actions (thin wrappers)
  createLesson: (data: LessonFormData) => Promise<Lesson | null>;
  updateLesson: (id: string, data: Partial<LessonFormData>) => Promise<Lesson | null>;
  getLessonById: (id: string) => Promise<Lesson | null>;
  getLessonsByModule: (moduleId: string) => Promise<Lesson[]>;
  deleteLesson: (id: string) => Promise<boolean>;
  
  // UI actions
  toggleSidebar: () => void;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Normalize booleans coming from API (may arrive as string/number)
  const toBool = (value: unknown): boolean => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value !== 0;
    if (typeof value === 'string') {
      const v = value.toLowerCase();
      return v === 'true' || v === '1';
    }
    return false;
  };

  const normalizeCourse = (course: any) => {
    const normalized = { ...course };
    // Preserve true/false if provided; otherwise infer sensible defaults
    const hasIsActiveField = Object.prototype.hasOwnProperty.call(course || {}, 'isActive');
    if (hasIsActiveField) {
      normalized.isActive = toBool(course?.isActive);
    } else {
      // Default to true if not provided by list endpoint
      normalized.isActive = true;
    }

    const hasHasDiscountField = Object.prototype.hasOwnProperty.call(course || {}, 'hasDiscount');
    if (hasHasDiscountField) {
      normalized.hasDiscount = toBool(course?.hasDiscount);
    } else {
      // Infer from numeric fields if available
      const discountPriceNum = Number(course?.discountPrice ?? 0);
      const savedAmountNum = Number(course?.savedAmount ?? 0);
      normalized.hasDiscount = (savedAmountNum > 0) || (discountPriceNum > 0);
    }

    return normalized;
  };

  // Initialize app
  useEffect(() => {
    const initializeApp = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      try {
        // Check if user is logged in
        const user = localStorage.getItem('user');
        if (user) {
          const userData = JSON.parse(user);
          dispatch({ type: 'SET_USER', payload: userData });
          dispatch({ type: 'SET_AUTHENTICATED', payload: true });
          
          // Load initial data
          await Promise.all([
            fetchDashboardStats(),
            fetchCategories()
          ]);
        }
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    initializeApp();
  }, []);

  // Students actions
  const fetchStudents = useCallback(async (): Promise<void> => {
    try {
      dispatch({ type: 'SET_STUDENTS_LOADING', payload: true });
      dispatch({ type: 'SET_STUDENTS_ERROR', payload: null });
      const res = await studentsApi.getAll();
      dispatch({ type: 'SET_STUDENTS', payload: res.data || [] });
    } catch (e) {
      console.error('Error fetching students:', e);
      dispatch({ type: 'SET_STUDENTS_ERROR', payload: e instanceof Error ? e.message : 'خطأ في جلب الطلاب' });
    } finally {
      dispatch({ type: 'SET_STUDENTS_LOADING', payload: false });
    }
  }, []);

  const fetchStudentById = useCallback(async (id: string): Promise<StudentDetails | null> => {
    try {
      const res = await studentsApi.getById(id);
      return res.data as StudentDetails;
    } catch (e) {
      console.error('Error fetching student by id:', e);
      return null;
    }
  }, []);

  const fetchPayments = useCallback(async (): Promise<void> => {
    try {
      dispatch({ type: 'SET_PAYMENTS_LOADING', payload: true });
      dispatch({ type: 'SET_PAYMENTS_ERROR', payload: null });
      const res = await api.payments.getAll();
      dispatch({ type: 'SET_PAYMENTS', payload: res.data || [] });
    } catch (e) {
      console.error('Error fetching payments:', e);
      dispatch({ type: 'SET_PAYMENTS_ERROR', payload: e instanceof Error ? e.message : 'خطأ في جلب المدفوعات' });
    } finally {
      dispatch({ type: 'SET_PAYMENTS_LOADING', payload: false });
    }
  }, []);

  const fetchPaymentById = useCallback(async (id: string): Promise<PaymentDetails | null> => {
    try {
      const res = await api.payments.getById(id);
      return res.data as PaymentDetails;
    } catch (e) {
      console.error('Error fetching payment by id:', e);
      return null;
    }
  }, []);

  // Auth actions
  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const response = await api.auth.login(email, password);
      console.log('🔍 Full response in AppContext:', response);
      
      // Check if response exists and is successful
      if (response && (response.success === true || response.success === undefined)) {
        // Extract user data and token from response
        let userData: User;
        let token: string;
        
        if (response.data && response.data.user) {
          // Standard API structure: { success: true, data: { user: User, token: string } }
          userData = response.data.user;
          token = response.data.token;
        } else if (response.data) {
          // Alternative structure: { success: true, data: User }
          userData = response.data as unknown as User;
          token = (response.data as any).token || 'temp-token';
        } else {
          // Fallback: response is the user data directly
          userData = response as unknown as User;
          token = (response as any).token || 'temp-token';
        }
        
        console.log('👤 User data:', userData);
        console.log('🔑 Token:', token);
        
        dispatch({ type: 'SET_USER', payload: userData });
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
        localStorage.setItem('user', JSON.stringify(userData));
        if (token) {
          localStorage.setItem('token', token);
        }
        
        // Load initial data after login
        await Promise.all([
          fetchDashboardStats(),
          fetchCategories()
        ]);
        
        // Login successful
        return true;
      }
      
      console.log('❌ Login failed - response.success is false');
      // Login failed
      return false;
    } catch (error) {
      console.error('❌ Login error in AppContext:', error);
      // Error occurred
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const logout = useCallback(() => {
    dispatch({ type: 'SET_USER', payload: null });
    dispatch({ type: 'SET_AUTHENTICATED', payload: false });
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    // Logout successful
  }, []);

  // Courses actions
  const fetchCourses = useCallback(async () => {
    try {
      dispatch({ type: 'SET_COURSES_LOADING', payload: true });
      dispatch({ type: 'SET_COURSES_ERROR', payload: null });
      
      const response = await api.courses.getAll();
      const normalized = Array.isArray(response.data) ? response.data.map(normalizeCourse) : [];
      dispatch({ type: 'SET_COURSES', payload: normalized });
    } catch (error) {
      console.error('Error fetching courses:', error);
      const errorMessage = error instanceof Error ? error.message : 'خطأ في جلب الكورسات';
      dispatch({ type: 'SET_COURSES_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_COURSES_LOADING', payload: false });
    }
  }, []);

  const fetchCourseById = useCallback(async (id: string): Promise<Course | null> => {
    try {
      const response = await api.courses.getById(id);
      return normalizeCourse(response.data) as Course;
    } catch (error) {
      console.error('Error fetching course by ID:', error);
      return null;
    }
  }, []);

  const fetchCoursesByCategory = useCallback(async (categoryId: string): Promise<Course[]> => {
    try {
      const response = await api.courses.getByCategory(categoryId);
      const normalized = Array.isArray(response.data) ? response.data.map(normalizeCourse) : [];
      return normalized as Course[];
    } catch (error) {
      console.error('Error fetching courses by category:', error);
      return [];
    }
  }, []);

  const createCourse = useCallback(async (courseData: CourseFormData): Promise<boolean> => {
    try {
      console.log('🚀 AppContext: Creating course with data:', courseData);
      const response = await api.courses.create(courseData);
      console.log('✅ AppContext: Create response received:', response);
      
      // Consider success if success===true OR data exists OR response looks like a Course object
      const hasData = !!(response as any)?.data;
      const looksLikeCourse = !!((response as any)?.id && (((response as any)?.title_ar) || ((response as any)?.title_en)));
      const isSuccess = (response as any)?.success === true || hasData || looksLikeCourse;

      if (response && isSuccess) {
        console.log('✅ AppContext: Course created successfully (flex success handling)');
        const rawCourse = hasData ? (response as any).data : (looksLikeCourse ? response : null);
        if (!rawCourse) {
          console.warn('⚠️ AppContext: No course payload found despite success.');
          return true;
        }
        // Normalize the course data before adding to state
        const newCourse = normalizeCourse({ ...rawCourse });
        // Ensure image URL is properly formatted
        if (newCourse.image && !newCourse.image.startsWith('http')) {
          newCourse.image = `https://courses.api.inno-code.com/${newCourse.image}`;
        }
        console.log('✅ AppContext: Normalized course data:', newCourse);
        dispatch({ type: 'ADD_COURSE', payload: newCourse });
        return true;
      }
      
      console.log('❌ AppContext: Create failed - response success is false or missing');
      return false;
    } catch (error) {
      console.error('❌ AppContext: Error creating course:', error);
      return false;
    }
  }, []);

  const updateCourse = useCallback(async (id: string, courseData: CourseFormData): Promise<boolean> => {
    try {
      console.log('🚀 AppContext: Updating course', { id, courseData });
      const response = await api.courses.update(id, courseData);
      console.log('✅ AppContext: Update response received:', response);
      
      // Consider success if success===true OR data exists OR response looks like a Course object
      const hasData = !!(response as any)?.data;
      const looksLikeCourse = !!((response as any)?.id && (((response as any)?.title_ar) || ((response as any)?.title_en)));
      const isSuccess = (response as any)?.success === true || hasData || looksLikeCourse;

      if (response && isSuccess) {
        console.log('✅ AppContext: Course updated successfully (flex success handling)');
        const rawCourse = hasData ? (response as any).data : (looksLikeCourse ? response : null);
        if (!rawCourse) {
          console.warn('⚠️ AppContext: No course payload found despite success.');
          return true;
        }
        // Normalize the course data before updating state
        const updatedCourse = normalizeCourse({ ...rawCourse });
        // Ensure image URL is properly formatted
        if (updatedCourse.image && !updatedCourse.image.startsWith('http')) {
          updatedCourse.image = `https://courses.api.inno-code.com/${updatedCourse.image}`;
        }
        console.log('✅ AppContext: Normalized updated course data:', updatedCourse);
        console.log('🔍 AppContext: Dispatching UPDATE_COURSE action');
        dispatch({ type: 'UPDATE_COURSE', payload: updatedCourse });
        return true;
      }
      
      console.log('❌ AppContext: Update failed - response success is false or missing');
      return false;
    } catch (error) {
      console.error('❌ AppContext: Error updating course:', error);
      return false;
    }
  }, []);

  const deleteCourse = useCallback(async (id: string): Promise<boolean> => {
    try {
      const response = await api.courses.delete(id);
      console.log('🔍 AppContext deleteCourse response:', response);
      
      // For delete, we're more lenient - if no error was thrown, assume success
      if (response && typeof response === 'object') {
        if (response.success === true || response.success === undefined || response.success === null) {
          console.log('✅ Course deleted successfully');
        dispatch({ type: 'DELETE_COURSE', payload: id });
        return true;
        }
        
        if (response.success === false) {
          console.log('❌ API returned success: false for delete');
          return false;
        }
      }
      
      // If we get here without an error, assume success
      console.log('✅ Course deleted successfully (no explicit success field)');
      dispatch({ type: 'DELETE_COURSE', payload: id });
      return true;
    } catch (error) {
      console.error('Error deleting course:', error);
      return false;
    }
  }, []);

  // Categories actions
  const fetchCategories = useCallback(async () => {
    try {
      dispatch({ type: 'SET_CATEGORIES_LOADING', payload: true });
      dispatch({ type: 'SET_CATEGORIES_ERROR', payload: null });
      
      const response = await api.categories.getAll();
      dispatch({ type: 'SET_CATEGORIES', payload: response.data });
    } catch (error) {
      console.error('Error fetching categories:', error);
      const errorMessage = error instanceof Error ? error.message : 'خطأ في جلب التصنيفات';
      dispatch({ type: 'SET_CATEGORIES_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_CATEGORIES_LOADING', payload: false });
    }
  }, []);

  const createCategory = useCallback(async (categoryData: CategoryFormData | FormData): Promise<boolean> => {
    try {
      const response = await api.categories.create(categoryData);
      if (response.success) {
        dispatch({ type: 'ADD_CATEGORY', payload: response.data });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error creating category:', error);
      return false;
    }
  }, []);

  const updateCategory = useCallback(async (id: string, categoryData: CategoryFormData | FormData): Promise<boolean> => {
    try {
      const response = await api.categories.update(id, categoryData);
      if (response.success) {
        dispatch({ type: 'UPDATE_CATEGORY', payload: response.data });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating category:', error);
      return false;
    }
  }, []);

  const deleteCategory = useCallback(async (id: string): Promise<boolean> => {
    try {
      const response = await api.categories.delete(id);
      if (response.success) {
        dispatch({ type: 'DELETE_CATEGORY', payload: id });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting category:', error);
      return false;
    }
  }, []);

  // Dashboard actions
  const fetchDashboardStats = useCallback(async () => {
    try {
      dispatch({ type: 'SET_DASHBOARD_LOADING', payload: true });
      
      const response = await api.dashboard.getStats();
      dispatch({ type: 'SET_DASHBOARD_STATS', payload: response.data });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      dispatch({ type: 'SET_DASHBOARD_LOADING', payload: false });
    }
  }, []);

  // Instructors actions
  const fetchInstructors = useCallback(async () => {
    try {
      dispatch({ type: 'SET_INSTRUCTORS_LOADING', payload: true });
      dispatch({ type: 'SET_INSTRUCTORS_ERROR', payload: null });
      
      const response = await api.instructors.getAll();
      dispatch({ type: 'SET_INSTRUCTORS', payload: response.data });
    } catch (error) {
      console.error('Error fetching instructors:', error);
      const errorMessage = error instanceof Error ? error.message : 'خطأ في جلب المدربين';
      dispatch({ type: 'SET_INSTRUCTORS_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_INSTRUCTORS_LOADING', payload: false });
    }
  }, []);

  const createInstructor = useCallback(async (instructorData: CreateInstructorData): Promise<boolean> => {
    try {
      const response = await api.instructors.create(instructorData);
      if (response.success) {
        dispatch({ type: 'ADD_INSTRUCTOR', payload: response.data });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error creating instructor:', error);
      return false;
    }
  }, []);

  const updateInstructor = useCallback(async (id: string, instructorData: UpdateInstructorData): Promise<boolean> => {
    try {
      console.log('🔧 AppContext: Updating instructor with ID:', id);
      console.log('🔧 AppContext: Update data:', instructorData);
      
      const response = await api.instructors.update(id, instructorData);
      console.log('🔧 AppContext: Update response:', response);
      
      if (response.success) {
        console.log('🔧 AppContext: Updating instructor in state:', response.data);
        dispatch({ type: 'UPDATE_INSTRUCTOR', payload: response.data });
        return true;
      }
      console.log('🔧 AppContext: Update response success is false');
      return false;
    } catch (error) {
      console.error('Error updating instructor:', error);
      return false;
    }
  }, []);

  const deleteInstructor = useCallback(async (id: string): Promise<boolean> => {
    try {
      const response = await api.instructors.delete(id);
      if (response.success) {
        dispatch({ type: 'DELETE_INSTRUCTOR', payload: id });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting instructor:', error);
      return false;
    }
  }, []);

  // UI actions
  const toggleSidebar = useCallback(() => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  }, []);

  // Modules actions
  const createModule = useCallback(async (data: ModuleFormData): Promise<CourseModule | null> => {
    try {
      const res = await api.modules.create(data);
      return (res as any).module || (res as any).data?.module || (res as any).data || null;
    } catch (e) {
      console.error('Error creating module:', e);
      return null;
    }
  }, []);

  const updateModule = useCallback(async (id: string, data: Partial<ModuleFormData>): Promise<CourseModule | null> => {
    try {
      const res = await api.modules.update(id, data);
      return (res as any).module || (res as any).data?.module || (res as any).data || null;
    } catch (e) {
      console.error('Error updating module:', e);
      return null;
    }
  }, []);

  const getModuleById = useCallback(async (id: string): Promise<CourseModule | null> => {
    try {
      const res = await api.modules.getById(id);
      return (res as any).module || (res as any).data?.module || (res as any).data || null;
    } catch (e) {
      console.error('Error getting module:', e);
      return null;
    }
  }, []);

  const deleteModule = useCallback(async (id: string): Promise<boolean> => {
    try {
      const res = await api.modules.delete(id);
      return !!(res && (res as any).success !== false);
    } catch (e) {
      console.error('Error deleting module:', e);
      return false;
    }
  }, []);

  // Lessons actions
  const createLesson = useCallback(async (data: LessonFormData): Promise<Lesson | null> => {
    try {
      const res = await api.lessons.create(data);
      return (res as any).lesson || (res as any).data?.lesson || (res as any).data || null;
    } catch (e) {
      console.error('Error creating lesson:', e);
      return null;
    }
  }, []);

  const updateLesson = useCallback(async (id: string, data: Partial<LessonFormData>): Promise<Lesson | null> => {
    try {
      const res = await api.lessons.update(id, data);
      return (res as any).lesson || (res as any).data?.lesson || (res as any).data || null;
    } catch (e) {
      console.error('Error updating lesson:', e);
      return null;
    }
  }, []);

  const getLessonById = useCallback(async (id: string): Promise<Lesson | null> => {
    try {
      const res = await api.lessons.getById(id);
      return (res as any).lesson || (res as any).data?.lesson || (res as any).data || null;
    } catch (e) {
      console.error('Error getting lesson:', e);
      return null;
    }
  }, []);

  const getLessonsByModule = useCallback(async (moduleId: string): Promise<Lesson[]> => {
    try {
      const res = await api.lessons.getByModule(moduleId);
      return (res as any).lessons || (res as any).data?.lessons || (res as any).data || [];
    } catch (e) {
      console.error('Error getting lessons by module:', e);
      return [];
    }
  }, []);

  const deleteLesson = useCallback(async (id: string): Promise<boolean> => {
    try {
      const res = await api.lessons.delete(id);
      return !!(res && (res as any).success !== false);
    } catch (e) {
      console.error('Error deleting lesson:', e);
      return false;
    }
  }, []);


  const value: AppContextType = {
    state,
    dispatch,
    login,
    logout,
    fetchCourses,
    fetchCourseById,
    fetchCoursesByCategory,
    createCourse,
    updateCourse,
    deleteCourse,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    fetchInstructors,
    createInstructor,
    updateInstructor,
    deleteInstructor,
    fetchDashboardStats,
    fetchStudents,
    fetchStudentById,
    fetchPayments,
    fetchPaymentById,
    toggleSidebar,
    createModule,
    updateModule,
    getModuleById,
    deleteModule,
    createLesson,
    updateLesson,
    getLessonById,
    getLessonsByModule,
    deleteLesson
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

