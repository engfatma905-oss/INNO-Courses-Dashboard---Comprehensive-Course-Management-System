// Course Types
export interface Course {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  price: number;
  discountPrice?: number | null;
  hasDiscount?: boolean;
  isActive?: boolean;
  instructorId: string;
  categoryId: string;
  createdAt: string;
  image?: string;
  category?: {
    id: string;
    title_en: string;
    title_ar: string;
  };
  instructor?: {
    id: string;
    name: string;
    email?: string;
  };
  modules?: CourseModule[];
  reviews?: CourseReview[];
  tags: Tag[];
  finalPrice: number;
  savedAmount: number;
  avgRating?: number;
  reviewsCount?: number;
  hasAccess?: boolean | null;
  isEnrolled?: boolean;
  isPaid?: boolean;
  estimatedTime?: string;
  studentCount?: number;
  students?: any[];
  order?: any[];
}

export interface CourseModule {
  id: string;
  title_en: string;
  title_ar: string;
  order: number;
  courseId: string;
  createdAt?: string;
  lessons?: Lesson[];
}

export interface Lesson {
  id: string;
  title_en: string;
  title_ar: string;
  content_en?: string; // JSON string from API
  content_ar?: string; // JSON string from API
  videoUrl?: string;
  order: number;
  duration?: number; // seconds
  isLocked?: boolean;
  moduleId: string;
  createdAt?: string;
}

export interface CourseReview {
  id: string;
  rating: number;
  comment: string;
  user: {
    id: string;
    name: string;
  };
}

// Form Types for module/lesson
export interface ModuleFormData {
  title_en: string;
  title_ar: string;
  order: number;
  courseId: string;
}

export interface LessonFormData {
  title_en: string;
  title_ar: string;
  content_en?: string;
  content_ar?: string;
  videoUrl?: string;
  order: number;
  duration?: number;
  isLocked?: boolean;
  moduleId: string;
}

// Resource Types
export interface Resource {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'image' | 'link' | 'code';
  url: string;
  size?: number; // in bytes
}

// Category Types
export interface Category {
  id: string;
  title_en: string;
  title_ar: string;
  icon: string;
  createdAt: string;
  courseCount?: number;
}

// Category Form Data
export interface CategoryFormData {
  title_en: string;
  title_ar: string;
  icon: string;
}

// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'instructor' | 'student';
  createdAt: Date;
  lastLogin: Date;
}

// Instructor Types
export interface Instructor {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'INSTRUCTOR';
  createdAt: string;
  updatedAt?: string;
}

export interface CreateInstructorData {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface UpdateInstructorData {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalCourses: number;
  totalStudents: number;
  totalRevenue: number;
  activeCourses: number;
  recentCourses: Course[];
  topCategories: Category[];
}

// Navigation Types
export interface NavItem {
  title: string;
  href: string;
  icon: string;
  badge?: number;
  children?: NavItem[];
}

// Tag Types
export interface Tag {
  id: string;
  name_en: string;
  name_ar: string;
}

// Form Types
export interface CourseFormData {
  id?: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  price: number;
  discountPrice?: number | null;
  isActive?: boolean;
  instructorId: string;
  categoryId: string;
  tags?: string[];
  image?: File | string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Students
export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'STUDENT' | string;
  createdAt: string;
}

export interface StudentProgress {
  totalCourses: number;
  completedCourses: any[];
  ongoingCourses: any[];
  notStartedCourses: any[];
}

export interface StudentDetails extends Student {
  progress?: StudentProgress;
}

export interface Payment {
  id: string;
  originalPrice: number;
  paidPrice: number;
  // status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  status: string;
  createdAt: string;
  course?: {
    id: string;
    title_en: string;
    title_ar: string;
  };
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface PaymentDetails extends Payment {
  description?: string;
  notes?: string;
  refunded?: boolean;
  refundAmount?: number;
  refundReason?: string;
}

// Chat Types
export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'admin' | 'student' | 'instructor';
  content: string;
  timestamp: Date;
  isRead: boolean;
  conversationId: string;
  messageType: 'text' | 'image' | 'file';
  attachments?: ChatAttachment[];
}

export interface ChatConversation {
  id: string;
  studentId: string;
  createdAt: string;
  messages: ChatMessage[];
  student: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    profilePicture?: string;
    createdAt: string;
    fcmToken?: string;
  };
  // Optional fields for UI
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount?: number;
  isActive?: boolean;
}

export interface ChatAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
}

export interface ChatState {
  currentConversation: ChatConversation | null;
  messages: ChatMessage[];
  conversations: ChatConversation[];
  isLoading: boolean;
  error: string | null;
}

export interface CreateConversationData {
  studentId: string;
}

// Cycles Types
export type CycleStatus = 'UPCOMING' | 'CURRENT' | 'PAST'

export interface Cycle {
  id: string;
  title_en: string;
  title_ar: string;
  startDate: string; // ISO string
  endDate: string;   // ISO string
  status: CycleStatus;
  createdAt: string;
  updatedAt: string;
  courses?: Array<{
    id: string;
    title_en: string;
    title_ar: string;
    description_en?: string;
    description_ar?: string;
    price?: number;
    discountPrice?: number | null;
    hasDiscount?: boolean;
    image?: string;
    isActive?: boolean;
    instructorId?: string;
    categoryId?: string;
    createdAt?: string;
  }>
}

export interface CreateCycleData {
  title_en: string;
  title_ar: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  courseIds: string[];
}

export interface UpdateCycleData {
  title_en?: string;
  title_ar?: string;
  startDate?: string;
  endDate?: string;
  courseIds?: string[];
  addCourseIds?: string[];
  removeCourseIds?: string[];
  status?: CycleStatus;
}

export interface CourseCycleSummary {
  id: string;
  title_en: string;
  title_ar: string;
  image?: string;
  totalStudents: number;
  completionRate: number;
  averageRating: number | null;
  instructor: { id: string; name: string; email?: string };
  cycleId: string;
  cycleStatus: CycleStatus;
}

// Notifications Types
export interface Notification {
  id: string;
  userId: string;
  title_en: string;
  title_ar: string;
  body_en: string;
  body_ar: string;
  data?: Record<string, any>;
  is_read: boolean;
  createdAt: string;
}
