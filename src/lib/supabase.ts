import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Cliente para operações do lado do servidor
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

// Tipos do banco de dados
export interface Profile {
  id: string
  email: string
  full_name?: string
  created_at: string
  updated_at: string
}

export interface UserGoal {
  id: string
  user_id: string
  goal: 'perda_peso' | 'ganho_massa' | 'resistencia'
  training_location: 'academia' | 'casa'
  weight?: number
  height?: number
  age?: number
  gender?: 'masculino' | 'feminino' | 'outro'
  activity_level?: 'sedentario' | 'leve' | 'moderado' | 'intenso' | 'muito_intenso'
  created_at: string
  updated_at: string
}

export interface WorkoutPlan {
  id: string
  user_id: string
  plan_data: any
  week_number: number
  created_at: string
  is_active: boolean
}

export interface NutritionPlan {
  id: string
  user_id: string
  plan_data: any
  week_number: number
  created_at: string
  is_active: boolean
}

export interface ProgressTracking {
  id: string
  user_id: string
  date: string
  weight?: number
  measurements?: any
  notes?: string
  created_at: string
}

export interface NutritionScan {
  id: string
  user_id: string
  image_url: string
  analysis_result: any
  created_at: string
}

export interface ChatMessage {
  id: string
  user_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface CommunityPost {
  id: string
  user_id: string
  title: string
  content: string
  likes: number
  created_at: string
  updated_at: string
}

export interface PostComment {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
}

export interface Feedback {
  id: string
  user_id: string
  subject: string
  message: string
  status: 'pendente' | 'em_analise' | 'resolvido'
  created_at: string
}
