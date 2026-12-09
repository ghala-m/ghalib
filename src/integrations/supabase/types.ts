export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ai_usage_log: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      app_admins: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      briefing_log: {
        Row: {
          briefing_date: string
          id: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          briefing_date: string
          id?: string
          sent_at?: string
          user_id: string
        }
        Update: {
          briefing_date?: string
          id?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          course_id: string | null
          created_at: string
          event_date: string
          event_time: string | null
          id: string
          notes: string | null
          notified_at: string | null
          remind_minutes: number | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          event_date: string
          event_time?: string | null
          id?: string
          notes?: string | null
          notified_at?: string | null
          remind_minutes?: number | null
          title: string
          user_id: string
        }
        Update: {
          course_id?: string | null
          created_at?: string
          event_date?: string
          event_time?: string | null
          id?: string
          notes?: string | null
          notified_at?: string | null
          remind_minutes?: number | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_colleges: {
        Row: {
          ar: string
          en: string | null
          id: string
          sort: number
          university_id: string
        }
        ComputedFields: never
        Insert: {
          ar: string
          en?: string | null
          id?: string
          sort?: number
          university_id: string
        }
        Update: {
          ar?: string
          en?: string | null
          id?: string
          sort?: number
          university_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_colleges_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "catalog_universities"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_majors: {
        Row: {
          ar: string
          college_id: string
          en: string
          id: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          ar: string
          college_id: string
          en: string
          id?: string
          sort?: number
        }
        Update: {
          ar?: string
          college_id?: string
          en?: string
          id?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "catalog_majors_college_id_fkey"
            columns: ["college_id"]
            isOneToOne: false
            referencedRelation: "catalog_colleges"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_reports: {
        Row: {
          college: string | null
          created_at: string
          id: string
          kind: string
          major: string | null
          message: string
          status: string
          university: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          college?: string | null
          created_at?: string
          id?: string
          kind: string
          major?: string | null
          message: string
          status?: string
          university?: string | null
          user_id: string
        }
        Update: {
          college?: string | null
          created_at?: string
          id?: string
          kind?: string
          major?: string | null
          message?: string
          status?: string
          university?: string | null
          user_id?: string
        }
        Relationships: []
      }
      catalog_universities: {
        Row: {
          active: boolean
          aliases: string[]
          ar: string
          en: string
          id: string
          official: string
          sort: number
          type: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          aliases?: string[]
          ar: string
          en: string
          id?: string
          official: string
          sort?: number
          type?: string
          verified?: boolean
        }
        Update: {
          active?: boolean
          aliases?: string[]
          ar?: string
          en?: string
          id?: string
          official?: string
          sort?: number
          type?: string
          verified?: boolean
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          session_id?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          created_at: string
          id: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      course_items: {
        Row: {
          completed: boolean
          course_id: string
          created_at: string
          description: string | null
          drop_lowest: boolean
          due_date: string | null
          due_time: string | null
          from_syllabus: boolean
          id: string
          notified_at: string | null
          score_earned: number | null
          score_max: number | null
          score_percent: number | null
          title: string
          type: Database["public"]["Enums"]["item_type"]
          user_id: string
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          course_id: string
          created_at?: string
          description?: string | null
          drop_lowest?: boolean
          due_date?: string | null
          due_time?: string | null
          from_syllabus?: boolean
          id?: string
          notified_at?: string | null
          score_earned?: number | null
          score_max?: number | null
          score_percent?: number | null
          title: string
          type?: Database["public"]["Enums"]["item_type"]
          user_id: string
          weight?: number | null
        }
        Update: {
          completed?: boolean
          course_id?: string
          created_at?: string
          description?: string | null
          drop_lowest?: boolean
          due_date?: string | null
          due_time?: string | null
          from_syllabus?: boolean
          id?: string
          notified_at?: string | null
          score_earned?: number | null
          score_max?: number | null
          score_percent?: number | null
          title?: string
          type?: Database["public"]["Enums"]["item_type"]
          user_id?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "course_items_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_weeks: {
        Row: {
          completed: boolean
          course_id: string
          created_at: string
          end_date: string | null
          id: string
          notes: string | null
          outcomes: string | null
          resources: NonNullable<Json>
          start_date: string | null
          tasks: string | null
          textbook: string | null
          title: string | null
          topic: string | null
          user_id: string
          week_number: number
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          course_id: string
          created_at?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          outcomes?: string | null
          resources?: NonNullable<Json>
          start_date?: string | null
          tasks?: string | null
          textbook?: string | null
          title?: string | null
          topic?: string | null
          user_id?: string
          week_number: number
        }
        Update: {
          completed?: boolean
          course_id?: string
          created_at?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          outcomes?: string | null
          resources?: NonNullable<Json>
          start_date?: string | null
          tasks?: string | null
          textbook?: string | null
          title?: string | null
          topic?: string | null
          user_id?: string
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_weeks_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          alt_group: string | null
          archived: boolean
          box_name: string | null
          box_required: number | null
          calendar_default_view: string
          category: Database["public"]["Enums"]["course_category"]
          code: string | null
          color: string | null
          completed_term: string | null
          created_at: string
          credits: number | null
          final_grade: string | null
          grade_points: number | null
          id: string
          instructor: string | null
          is_retake: boolean
          location: string | null
          meetings: NonNullable<Json>
          name: string
          nickname: string | null
          notes: string | null
          plan_level: number | null
          prerequisites: string[]
          previous_attempt_id: string | null
          section_order: NonNullable<Json>
          status: Database["public"]["Enums"]["course_status"]
          syllabus_path: string | null
          term: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alt_group?: string | null
          archived?: boolean
          box_name?: string | null
          box_required?: number | null
          calendar_default_view?: string
          category?: Database["public"]["Enums"]["course_category"]
          code?: string | null
          color?: string | null
          completed_term?: string | null
          created_at?: string
          credits?: number | null
          final_grade?: string | null
          grade_points?: number | null
          id?: string
          instructor?: string | null
          is_retake?: boolean
          location?: string | null
          meetings?: NonNullable<Json>
          name: string
          nickname?: string | null
          notes?: string | null
          plan_level?: number | null
          prerequisites?: string[]
          previous_attempt_id?: string | null
          section_order?: NonNullable<Json>
          status?: Database["public"]["Enums"]["course_status"]
          syllabus_path?: string | null
          term?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          alt_group?: string | null
          archived?: boolean
          box_name?: string | null
          box_required?: number | null
          calendar_default_view?: string
          category?: Database["public"]["Enums"]["course_category"]
          code?: string | null
          color?: string | null
          completed_term?: string | null
          created_at?: string
          credits?: number | null
          final_grade?: string | null
          grade_points?: number | null
          id?: string
          instructor?: string | null
          is_retake?: boolean
          location?: string | null
          meetings?: NonNullable<Json>
          name?: string
          nickname?: string | null
          notes?: string | null
          plan_level?: number | null
          prerequisites?: string[]
          previous_attempt_id?: string | null
          section_order?: NonNullable<Json>
          status?: Database["public"]["Enums"]["course_status"]
          syllabus_path?: string | null
          term?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_previous_attempt_id_fkey"
            columns: ["previous_attempt_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      grade_weights: {
        Row: {
          category: string
          course_id: string
          created_at: string
          id: string
          percentage: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          course_id: string
          created_at?: string
          id?: string
          percentage?: number
          user_id: string
        }
        Update: {
          category?: string
          course_id?: string
          created_at?: string
          id?: string
          percentage?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grade_weights_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      professor_review_reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          review_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason: string
          review_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          review_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professor_review_reports_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "professor_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      professor_reviews: {
        Row: {
          comment: string
          course_name: string
          created_at: string
          id: string
          is_anonymous: boolean
          professor_id: string
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment: string
          course_name?: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          professor_id: string
          rating: number
          user_id: string
        }
        Update: {
          comment?: string
          course_name?: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          professor_id?: string
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professor_reviews_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professors"
            referencedColumns: ["id"]
          },
        ]
      }
      professors: {
        Row: {
          created_at: string
          created_by: string
          department: string
          id: string
          name: string
          university: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          department?: string
          id?: string
          name: string
          university: string
        }
        Update: {
          created_at?: string
          created_by?: string
          department?: string
          id?: string
          name?: string
          university?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accent_color: string | null
          briefing_buffer_minutes: number
          briefing_enabled: boolean
          briefing_lead_minutes: number
          college: string | null
          commute_mode: string
          created_at: string
          current_term: string | null
          full_name: string | null
          home_address: string | null
          home_lat: number | null
          home_lng: number | null
          id: string
          language: string
          major: string | null
          onboarding_completed: boolean
          overall_gpa: number | null
          semester_gpa: number | null
          sounds_enabled: boolean
          term_number: number
          theme: string
          timezone: string
          total_credits: number
          university: string | null
          university_address: string | null
          university_lat: number | null
          university_lng: number | null
          university_switched_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          briefing_buffer_minutes?: number
          briefing_enabled?: boolean
          briefing_lead_minutes?: number
          college?: string | null
          commute_mode?: string
          created_at?: string
          current_term?: string | null
          full_name?: string | null
          home_address?: string | null
          home_lat?: number | null
          home_lng?: number | null
          id: string
          language?: string
          major?: string | null
          onboarding_completed?: boolean
          overall_gpa?: number | null
          semester_gpa?: number | null
          sounds_enabled?: boolean
          term_number?: number
          theme?: string
          timezone?: string
          total_credits?: number
          university?: string | null
          university_address?: string | null
          university_lat?: number | null
          university_lng?: number | null
          university_switched_at?: string | null
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          briefing_buffer_minutes?: number
          briefing_enabled?: boolean
          briefing_lead_minutes?: number
          college?: string | null
          commute_mode?: string
          created_at?: string
          current_term?: string | null
          full_name?: string | null
          home_address?: string | null
          home_lat?: number | null
          home_lng?: number | null
          id?: string
          language?: string
          major?: string | null
          onboarding_completed?: boolean
          overall_gpa?: number | null
          semester_gpa?: number | null
          sounds_enabled?: boolean
          term_number?: number
          theme?: string
          timezone?: string
          total_credits?: number
          university?: string | null
          university_address?: string | null
          university_lat?: number | null
          university_lng?: number | null
          university_switched_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      study_materials: {
        Row: {
          content: NonNullable<Json>
          course_id: string | null
          created_at: string
          id: string
          kind: string
          source_excerpt: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          course_id?: string | null
          created_at?: string
          id?: string
          kind: string
          source_excerpt?: string | null
          title: string
          user_id: string
        }
        Update: {
          content?: NonNullable<Json>
          course_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          source_excerpt?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_materials_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      study_streak: {
        Row: {
          count: number
          created_at: string
          id: string
          log_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          created_at?: string
          id?: string
          log_date: string
          user_id: string
        }
        Update: {
          count?: number
          created_at?: string
          id?: string
          log_date?: string
          user_id?: string
        }
        Relationships: []
      }
      term_calendar_events: {
        Row: {
          created_at: string
          end_date: string | null
          event_type: string
          id: string
          start_date: string
          term_id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date?: string | null
          event_type?: string
          id?: string
          start_date: string
          term_id: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          event_type?: string
          id?: string
          start_date?: string
          term_id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "term_calendar_events_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
        ]
      }
      terms: {
        Row: {
          created_at: string
          credits: number | null
          end_date: string | null
          gpa: number | null
          id: string
          is_active: boolean
          name: string
          start_date: string | null
          term_number: number
          user_id: string
          weeks_count: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits?: number | null
          end_date?: string | null
          gpa?: number | null
          id?: string
          is_active?: boolean
          name: string
          start_date?: string | null
          term_number?: number
          user_id: string
          weeks_count?: number | null
        }
        Update: {
          created_at?: string
          credits?: number | null
          end_date?: string | null
          gpa?: number | null
          id?: string
          is_active?: boolean
          name?: string
          start_date?: string | null
          term_number?: number
          user_id?: string
          weeks_count?: number | null
        }
        Relationships: []
      }
      university_archives: {
        Row: {
          created_at: string
          delete_at: string
          expires_at: string
          id: string
          snapshot: NonNullable<Json>
          university: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delete_at?: string
          expires_at?: string
          id?: string
          snapshot: NonNullable<Json>
          university: string
          user_id: string
        }
        Update: {
          created_at?: string
          delete_at?: string
          expires_at?: string
          id?: string
          snapshot?: NonNullable<Json>
          university?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _archive_current_university: {
        Args: { p_university: string }
        Returns: undefined
      }
      _university_tables: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      _wipe_university_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      admin_list_admins: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          role: string
          user_id: string
        }[]
      }
      admin_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_remove_admin: { Args: { p_user_id: string }; Returns: undefined }
      admin_set_admin: {
        Args: { p_email: string; p_role: string }
        Returns: undefined
      }
      can_see_professor: { Args: { p_professor_id: string }; Returns: boolean }
      delete_my_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      is_app_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_tech_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      list_professor_reviews: {
        Args: { p_professor_id: string }
        Returns: {
          author_name: string
          comment: string
          course_name: string
          created_at: string
          id: string
          is_anonymous: boolean
          is_own: boolean
          professor_id: string
          rating: number
        }[]
      }
      my_admin_role: { Args: Record<PropertyKey, never>; Returns: string }
      professor_rating_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          average_rating: number
          professor_id: string
          review_count: number
        }[]
      }
      purge_expired_university_archives: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      restore_university_archive: {
        Args: { p_archive_id: string }
        Returns: undefined
      }
      switch_university: {
        Args: { p_new_university: string }
        Returns: undefined
      }
      university_key: { Args: { p_value: string }; Returns: string }
    }
    Enums: {
      course_category:
        | "general"
        | "college"
        | "major"
        | "major_elective"
        | "prep"
      course_status: "current" | "completed" | "future"
      item_type: "assignment" | "exam" | "quiz" | "project" | "other"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      course_category: [
        "general",
        "college",
        "major",
        "major_elective",
        "prep",
      ],
      course_status: ["current", "completed", "future"],
      item_type: ["assignment", "exam", "quiz", "project", "other"],
    },
  },
} as const
