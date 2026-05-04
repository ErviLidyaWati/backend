import { Request } from 'express';

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  address?: string;
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface AuthRequest extends Request {
  user?: User;
}

export interface Child {
  id: string;
  user_id: string;
  name: string;
  gender: 'male' | 'female';
  date_of_birth: Date;
  birth_weight?: number;
  birth_length?: number;
  created_at: Date;
  updated_at: Date;
}

export interface GrowthEntry {
  id: string;
  child_id: string;
  measurement_date: Date;
  age_months: number;
  weight_kg: number;
  height_cm: number;
  head_circumference_cm?: number;
  z_score_wfa?: number;
  z_score_lhfa?: number;
  z_score_wfl?: number;
  z_score_bmi?: number;
  status_gizi?: string;
  recommendations?: string;
  created_at: Date;
  updated_at: Date;
}

export interface WHOReference {
  age_months?: number;
  length_cm?: number;
  l: number;
  m: number;
  s: number;
}

export interface ZScoreResult {
  wfa?: number;
  lhfa?: number;
  wfl?: number;
  bmi?: number;
}

export interface GrowthClassification {
  bb_u: string;
  tb_u: string;
  bb_tb: string;
  imt_u: string;
  overall: string;
}

export interface EducationCategory {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  created_at: Date;
}

export interface EducationArticle {
  id: string;
  category_id?: string;
  title: string;
  content: string;
  thumbnail?: string;
  author?: string;
  read_time?: number;
  created_at: Date;
  updated_at: Date;
  is_bookmarked?: boolean;
}

export interface ChatSession {
  id: string;
  user_id: string;
  title?: string;
  created_at: Date;
  updated_at: Date;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: Date;
}