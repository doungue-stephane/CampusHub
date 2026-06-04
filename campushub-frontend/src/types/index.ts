// ── Auth ──────────────────────────────────────────────────
export interface User {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  role: "student" | "mentor" | "club_manager" | "admin"
  promotion: string | null
  specialty: string | null
  bio: string | null
  avatar_url: string | null
  is_active: boolean
  created_at: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

// ── Skills ────────────────────────────────────────────────
export interface Skill {
  id: string
  name: string
  category: "technical" | "soft" | "language" | "certification"
  taxonomy_ref: string | null
}

export interface UserSkill {
  id: string
  skill_id: string
  skill_name: string
  skill_category: string
  level: "beginner" | "intermediate" | "advanced" | "expert"
  validated_by: string | null
  validated_at: string | null
  created_at: string
}

// ── Projects ──────────────────────────────────────────────
export interface Project {
  id: string
  title: string
  description: string | null
  required_skills: RequiredSkill[]
  team_size_target: number | null
  duration_weeks: number | null
  supervisor_id: string | null
  status: "open" | "in_progress" | "closed"
  type: "open_innovation" | "personal" | "club" | null
  created_at: string
}

export interface RequiredSkill {
  skill_id: string
  level: string
  weight: number
}

export interface ProjectMatchResult {
  project_id: string
  title: string
  description: string | null
  score: number
  score_percent: number
}

export interface StudentMatchResult {
  user_id: string
  score: number
  score_percent: number
}

export interface Application {
  id: string
  project_id: string
  student_id: string
  status: "pending" | "accepted" | "rejected"
  match_score: number | null
  applied_at: string
}

// ── Mentoring ─────────────────────────────────────────────
export interface MentoringPair {
  id: string
  mentor_id: string
  mentee_id: string
  match_score: number | null
  status: "active" | "paused" | "completed"
  started_at: string
}

export interface MentoringSession {
  id: string
  pair_id: string
  scheduled_at: string | null
  duration_minutes: number | null
  notes: string | null
  status: "scheduled" | "done" | "cancelled"
  mentor_rating: number | null
  mentee_rating: number | null
  feedback_mentor: string | null
  feedback_mentee: string | null
  created_at: string
}

export interface Message {
  id: string
  pair_id: string
  sender_id: string
  content: string
  read_at: string | null
  sent_at: string
}

export interface MentorDashboard {
  total_mentees: number
  active_pairs: number
  total_sessions: number
  sessions_done: number
  average_rating: number | null
}

// ── Clubs ─────────────────────────────────────────────────
export interface Club {
  id: string
  name: string
  description: string | null
  logo_url: string | null
  manager_id: string | null
  created_at: string
}

export interface ClubMember {
  id: string
  club_id: string
  user_id: string
  role: string
  joined_at: string
  left_at: string | null
}

export interface ClubKPIs {
  club_id: string
  club_name: string
  total_members: number
  active_members: number
  retention_rate: number
  total_offers: number
  open_offers: number
}

export interface ClubOffer {
  id: string
  club_id: string
  title: string
  description: string | null
  required_skills: any[]
  status: "open" | "closed"
  created_at: string
}

// ── Events ────────────────────────────────────────────────
export interface Event {
  id: string
  title: string
  description: string | null
  organizer_id: string | null
  organizer_club_id: string | null
  location: string | null
  starts_at: string | null
  ends_at: string | null
  capacity: number | null
  tags: string[]
  status: "published" | "cancelled" | "draft"
  created_at: string
}

export interface EventRecommendation {
  event_id: string
  title: string
  description: string | null
  starts_at: string | null
  location: string | null
  tags: string[]
  relevance_score: number
}

export interface EventAnalytics {
  event_id: string
  title: string
  capacity: number | null
  total_registered: number
  total_cancelled: number
  waitlist_count: number
  fill_rate: number | null
  average_feedback: number | null
}
