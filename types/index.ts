export type SubscriptionTier = 'explorer' | 'guided' | 'vip'
export type SubscriptionStatus = 'active' | 'canceled' | 'past_due'
export type UserRole = 'student' | 'teacher' | 'admin'

export interface User {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  role: UserRole
  subscription_tier?: SubscriptionTier
  subscription_status?: SubscriptionStatus
  stripe_customer_id?: string
  created_at: string
  updated_at: string
}

export interface Course {
  id: string
  title: string
  slug: string
  description?: string
  level: number
  sort_order: number
  thumbnail_url?: string
  is_published: boolean
  required_tier: SubscriptionTier
  created_at: string
  lessons?: Lesson[]
}

export interface Lesson {
  id: string
  course_id: string
  title: string
  description?: string
  video_url: string
  duration_seconds?: number
  sort_order: number
  resources: Resource[]
  is_published: boolean
  created_at: string
  progress?: LessonProgress
}

export interface Resource {
  name: string
  url: string
  type: 'pdf' | 'image' | 'other'
}

export interface LessonProgress {
  id: string
  user_id: string
  lesson_id: string
  status: 'not_started' | 'in_progress' | 'completed'
  watched_seconds: number
  completed_at?: string
}

export interface Assignment {
  id: string
  course_id: string
  title: string
  description?: string
  requirements?: string
  sort_order: number
  created_at: string
}

export interface Submission {
  id: string
  user_id: string
  assignment_id: string
  video_url: string
  video_duration_seconds?: number
  student_notes?: string
  status: 'pending' | 'reviewed' | 'revision_needed'
  submitted_at: string
  reviewed_at?: string
  user?: User
  assignment?: Assignment
  feedback?: Feedback[]
}

export interface Feedback {
  id: string
  submission_id: string
  teacher_id: string
  video_url?: string
  audio_url?: string
  text_feedback?: string
  rating?: number
  strengths?: string
  improvements?: string
  next_steps?: string
  created_at: string
  teacher?: User
}

export interface Booking {
  id: string
  user_id: string
  booking_date: string
  start_time: string
  end_time: string
  status: 'confirmed' | 'completed' | 'canceled'
  notes?: string
  created_at: string
  user?: User
}

export interface Badge {
  id: string
  name: string
  description?: string
  icon_url?: string
  requirement_type: string
  requirement_value?: Record<string, unknown>
}

export interface UserBadge {
  user_id: string
  badge_id: string
  earned_at: string
  badge?: Badge
}
