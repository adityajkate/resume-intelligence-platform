export type SessionStatus = 'processing' | 'ready' | 'failed' | 'deleted';

export interface UploadResponse {
  session_id: string;
  status: SessionStatus;
  detail: string;
}

export interface MultiUploadResponse {
  sessions: UploadResponse[];
}

export interface StatusResponse {
  session_id: string;
  status: SessionStatus;
  original_filename: string;
  created_at: string;
  updated_at: string;
  chunk_count: number;
  error?: string | null;
  has_insights: boolean;
}

export interface ResumeInsights {
  session_id: string;
  professional_summary: string;
  categorized_skills: {
    technical: string[];
    soft: string[];
  };
  inferred_experience_level: string;
  top_roles_fit: string[];
  ats_compatibility_score: number;
  ats_feedback: string[];
  strengths: string[];
  weaknesses: string[];
  improvement_suggestions: string[];
  education_details: Array<{ degree: string; institution: string; year: string; details: string }>;
  certifications: string[];
  missing_keywords: string[];
  overall_rating: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export type JobType = 'remote' | 'onsite' | 'hybrid' | 'internship' | 'parttime' | 'fulltime';

export interface JobSearchRequest {
  query: string;
  location: string;
  job_type: JobType;
  page: number;
  limit: number;
}

export interface JobResult {
  title: string;
  company: string;
  location: string;
  job_type: string;
  source: string;
  apply_url: string;
  description: string;
  posted_at: string;
  salary: string;
}

export interface JobSearchResponse {
  provider: string;
  fallback_used: boolean;
  page: number;
  limit: number;
  total_estimate?: number | null;
  jobs: JobResult[];
}

export interface MatchResponse {
  session_id: string;
  match_score: number;
  matching_keywords: string[];
  missing_keywords: string[];
  summary_rewrite_suggestion: string;
}

export interface RewriteResponse {
  alternatives: string[];
}

export interface CareerPathResponse {
  session_id: string;
  roadmap: Array<{
    step: number;
    target_role: string;
    timeline: string;
    skills_to_acquire: string[];
    certifications: string[];
    rationale: string;
  }>;
}

export interface CompareResponse {
  compared_session_ids: string[];
  winner_by_category: Record<string, string>;
  side_by_side: Array<Record<string, unknown>>;
  recommendation: string;
}

export interface CoverLetterResponse {
  session_id: string;
  cover_letter: string;
}
