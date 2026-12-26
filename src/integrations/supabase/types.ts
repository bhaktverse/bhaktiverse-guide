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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          badge_icon: string | null
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          name: string
          points_required: number | null
          rarity: Database["public"]["Enums"]["rarity_type"] | null
        }
        ComputedFields: never
        Insert: {
          badge_icon?: string | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          points_required?: number | null
          rarity?: Database["public"]["Enums"]["rarity_type"] | null
        }
        Update: {
          badge_icon?: string | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          points_required?: number | null
          rarity?: Database["public"]["Enums"]["rarity_type"] | null
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          admin_user_id: string
          created_at: string | null
          details: Json | null
          id: string
          target_id: string | null
          target_table: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_user_id: string
          created_at?: string | null
          details?: Json | null
          id?: string
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          admin_user_id?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      ai_chat_sessions: {
        Row: {
          context_data: Json | null
          created_at: string | null
          id: string
          last_activity: string | null
          messages: Json | null
          session_type: Database["public"]["Enums"]["session_type"] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          context_data?: Json | null
          created_at?: string | null
          id?: string
          last_activity?: string | null
          messages?: Json | null
          session_type?: Database["public"]["Enums"]["session_type"] | null
          user_id: string
        }
        Update: {
          context_data?: Json | null
          created_at?: string | null
          id?: string
          last_activity?: string | null
          messages?: Json | null
          session_type?: Database["public"]["Enums"]["session_type"] | null
          user_id?: string
        }
        Relationships: []
      }
      api_response_cache: {
        Row: {
          cache_key: string
          created_at: string
          expires_at: string
          function_name: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          created_at?: string
          expires_at: string
          function_name: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          created_at?: string
          expires_at?: string
          function_name?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      astro_charts: {
        Row: {
          cache_key: string
          chart: NonNullable<Json>
          computed_with: string | null
          created_at: string
          dashas: Json | null
          dob: string
          doshas: Json | null
          id: string
          latitude: number | null
          longitude: number | null
          tob: string | null
          tz_offset: number | null
          updated_at: string
          user_id: string | null
          yogas: Json | null
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          chart: NonNullable<Json>
          computed_with?: string | null
          created_at?: string
          dashas?: Json | null
          dob: string
          doshas?: Json | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          tob?: string | null
          tz_offset?: number | null
          updated_at?: string
          user_id?: string | null
          yogas?: Json | null
        }
        Update: {
          cache_key?: string
          chart?: NonNullable<Json>
          computed_with?: string | null
          created_at?: string
          dashas?: Json | null
          dob?: string
          doshas?: Json | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          tob?: string | null
          tz_offset?: number | null
          updated_at?: string
          user_id?: string | null
          yogas?: Json | null
        }
        Relationships: []
      }
      astro_profiles: {
        Row: {
          chart_hash: string | null
          created_at: string | null
          dasha_data: Json | null
          dob: string
          id: string
          lagna: Database["public"]["Enums"]["zodiac_sign"] | null
          name: string
          place: string | null
          planets_data: Json | null
          rashi: Database["public"]["Enums"]["zodiac_sign"] | null
          tob: string | null
          updated_at: string | null
          user_id: string
          yogas: Json | null
        }
        ComputedFields: never
        Insert: {
          chart_hash?: string | null
          created_at?: string | null
          dasha_data?: Json | null
          dob: string
          id?: string
          lagna?: Database["public"]["Enums"]["zodiac_sign"] | null
          name: string
          place?: string | null
          planets_data?: Json | null
          rashi?: Database["public"]["Enums"]["zodiac_sign"] | null
          tob?: string | null
          updated_at?: string | null
          user_id: string
          yogas?: Json | null
        }
        Update: {
          chart_hash?: string | null
          created_at?: string | null
          dasha_data?: Json | null
          dob?: string
          id?: string
          lagna?: Database["public"]["Enums"]["zodiac_sign"] | null
          name?: string
          place?: string | null
          planets_data?: Json | null
          rashi?: Database["public"]["Enums"]["zodiac_sign"] | null
          tob?: string | null
          updated_at?: string | null
          user_id?: string
          yogas?: Json | null
        }
        Relationships: []
      }
      audio_heal_runs: {
        Row: {
          broken_count: number
          details: Json | null
          duration_ms: number | null
          error: string | null
          failed_count: number
          finished_at: string | null
          healed_count: number
          healthy_count: number
          id: string
          started_at: string
          status: string
          total_checked: number
          trigger_kind: string
        }
        ComputedFields: never
        Insert: {
          broken_count?: number
          details?: Json | null
          duration_ms?: number | null
          error?: string | null
          failed_count?: number
          finished_at?: string | null
          healed_count?: number
          healthy_count?: number
          id?: string
          started_at?: string
          status?: string
          total_checked?: number
          trigger_kind?: string
        }
        Update: {
          broken_count?: number
          details?: Json | null
          duration_ms?: number | null
          error?: string | null
          failed_count?: number
          finished_at?: string | null
          healed_count?: number
          healthy_count?: number
          id?: string
          started_at?: string
          status?: string
          total_checked?: number
          trigger_kind?: string
        }
        Relationships: []
      }
      audio_library: {
        Row: {
          artist: string | null
          associated_deity: string | null
          audio_url: string
          category: string
          content_length: number | null
          content_type: string | null
          created_at: string | null
          difficulty_level: string | null
          download_count: number | null
          duration: number
          id: string
          language: string
          last_checked_at: string | null
          last_error: string | null
          lyrics: string | null
          meaning: string | null
          mirror_urls: Json | null
          occasion: Json | null
          pronunciation_guide: string | null
          rating: number | null
          title: string
          updated_at: string | null
          url_status: string | null
        }
        ComputedFields: never
        Insert: {
          artist?: string | null
          associated_deity?: string | null
          audio_url: string
          category: string
          content_length?: number | null
          content_type?: string | null
          created_at?: string | null
          difficulty_level?: string | null
          download_count?: number | null
          duration: number
          id?: string
          language: string
          last_checked_at?: string | null
          last_error?: string | null
          lyrics?: string | null
          meaning?: string | null
          mirror_urls?: Json | null
          occasion?: Json | null
          pronunciation_guide?: string | null
          rating?: number | null
          title: string
          updated_at?: string | null
          url_status?: string | null
        }
        Update: {
          artist?: string | null
          associated_deity?: string | null
          audio_url?: string
          category?: string
          content_length?: number | null
          content_type?: string | null
          created_at?: string | null
          difficulty_level?: string | null
          download_count?: number | null
          duration?: number
          id?: string
          language?: string
          last_checked_at?: string | null
          last_error?: string | null
          lyrics?: string | null
          meaning?: string | null
          mirror_urls?: Json | null
          occasion?: Json | null
          pronunciation_guide?: string | null
          rating?: number | null
          title?: string
          updated_at?: string | null
          url_status?: string | null
        }
        Relationships: []
      }
      audio_reliability_events: {
        Row: {
          attempt: number
          created_at: string
          detail: NonNullable<Json>
          event_type: string
          id: string
          outcome: string | null
          track_title: string | null
          track_url: string | null
          user_id: string | null
          was_online: boolean | null
        }
        ComputedFields: never
        Insert: {
          attempt?: number
          created_at?: string
          detail?: NonNullable<Json>
          event_type: string
          id?: string
          outcome?: string | null
          track_title?: string | null
          track_url?: string | null
          user_id?: string | null
          was_online?: boolean | null
        }
        Update: {
          attempt?: number
          created_at?: string
          detail?: NonNullable<Json>
          event_type?: string
          id?: string
          outcome?: string | null
          track_title?: string | null
          track_url?: string | null
          user_id?: string | null
          was_online?: boolean | null
        }
        Relationships: []
      }
      bhakti_shorts: {
        Row: {
          approved: boolean | null
          category: string | null
          created_at: string | null
          creator_id: string | null
          description: string | null
          duration_seconds: number | null
          featured: boolean | null
          id: string
          likes_count: number | null
          tags: Json | null
          thumbnail_url: string | null
          title: string
          video_url: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean | null
          category?: string | null
          created_at?: string | null
          creator_id?: string | null
          description?: string | null
          duration_seconds?: number | null
          featured?: boolean | null
          id?: string
          likes_count?: number | null
          tags?: Json | null
          thumbnail_url?: string | null
          title: string
          video_url: string
          views_count?: number | null
        }
        Update: {
          approved?: boolean | null
          category?: string | null
          created_at?: string | null
          creator_id?: string | null
          description?: string | null
          duration_seconds?: number | null
          featured?: boolean | null
          id?: string
          likes_count?: number | null
          tags?: Json | null
          thumbnail_url?: string | null
          title?: string
          video_url?: string
          views_count?: number | null
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          created_at: string | null
          date: string
          description: string | null
          duration_hours: number | null
          event_type: Database["public"]["Enums"]["event_type"]
          id: string
          is_recurring: boolean | null
          recurrence_pattern: string | null
          regional_significance: Json | null
          reminder_enabled: boolean | null
          rituals: Json | null
          significance: string | null
          time: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date: string
          description?: string | null
          duration_hours?: number | null
          event_type: Database["public"]["Enums"]["event_type"]
          id?: string
          is_recurring?: boolean | null
          recurrence_pattern?: string | null
          regional_significance?: Json | null
          reminder_enabled?: boolean | null
          rituals?: Json | null
          significance?: string | null
          time?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          date?: string
          description?: string | null
          duration_hours?: number | null
          event_type?: Database["public"]["Enums"]["event_type"]
          id?: string
          is_recurring?: boolean | null
          recurrence_pattern?: string | null
          regional_significance?: Json | null
          reminder_enabled?: boolean | null
          rituals?: Json | null
          significance?: string | null
          time?: string | null
          title?: string
        }
        Relationships: []
      }
      community_posts: {
        Row: {
          comments_count: number | null
          content: string
          created_at: string | null
          featured: boolean | null
          id: string
          likes_count: number | null
          media_urls: Json | null
          post_type: Database["public"]["Enums"]["post_type"] | null
          shares_count: number | null
          tags: Json | null
          updated_at: string | null
          user_id: string
          visibility: Database["public"]["Enums"]["visibility_type"] | null
        }
        ComputedFields: never
        Insert: {
          comments_count?: number | null
          content: string
          created_at?: string | null
          featured?: boolean | null
          id?: string
          likes_count?: number | null
          media_urls?: Json | null
          post_type?: Database["public"]["Enums"]["post_type"] | null
          shares_count?: number | null
          tags?: Json | null
          updated_at?: string | null
          user_id: string
          visibility?: Database["public"]["Enums"]["visibility_type"] | null
        }
        Update: {
          comments_count?: number | null
          content?: string
          created_at?: string | null
          featured?: boolean | null
          id?: string
          likes_count?: number | null
          media_urls?: Json | null
          post_type?: Database["public"]["Enums"]["post_type"] | null
          shares_count?: number | null
          tags?: Json | null
          updated_at?: string | null
          user_id?: string
          visibility?: Database["public"]["Enums"]["visibility_type"] | null
        }
        Relationships: []
      }
      daily_challenges: {
        Row: {
          active_date: string | null
          challenge_type: string
          created_at: string | null
          deity_focus: string | null
          description: string | null
          difficulty: string | null
          icon: string | null
          id: string
          points_reward: number
          target_count: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          active_date?: string | null
          challenge_type?: string
          created_at?: string | null
          deity_focus?: string | null
          description?: string | null
          difficulty?: string | null
          icon?: string | null
          id?: string
          points_reward?: number
          target_count?: number | null
          title: string
        }
        Update: {
          active_date?: string | null
          challenge_type?: string
          created_at?: string | null
          deity_focus?: string | null
          description?: string | null
          difficulty?: string | null
          icon?: string | null
          id?: string
          points_reward?: number
          target_count?: number | null
          title?: string
        }
        Relationships: []
      }
      daily_devotions: {
        Row: {
          benefits: string | null
          color: string | null
          created_at: string | null
          day_of_week: number
          deity: string
          fast_recommendation: string | null
          id: string
          mantra: string | null
          planet: Database["public"]["Enums"]["planet_type"]
          puja_items: Json | null
          story: string | null
        }
        ComputedFields: never
        Insert: {
          benefits?: string | null
          color?: string | null
          created_at?: string | null
          day_of_week: number
          deity: string
          fast_recommendation?: string | null
          id?: string
          mantra?: string | null
          planet: Database["public"]["Enums"]["planet_type"]
          puja_items?: Json | null
          story?: string | null
        }
        Update: {
          benefits?: string | null
          color?: string | null
          created_at?: string | null
          day_of_week?: number
          deity?: string
          fast_recommendation?: string | null
          id?: string
          mantra?: string | null
          planet?: Database["public"]["Enums"]["planet_type"]
          puja_items?: Json | null
          story?: string | null
        }
        Relationships: []
      }
      divine_conversations: {
        Row: {
          confidence_score: number | null
          conversation_type: string | null
          created_at: string | null
          id: string
          input_text: string
          is_cached: boolean | null
          metadata: Json | null
          response_text: string
          topic: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confidence_score?: number | null
          conversation_type?: string | null
          created_at?: string | null
          id?: string
          input_text: string
          is_cached?: boolean | null
          metadata?: Json | null
          response_text: string
          topic?: string | null
          user_id: string
        }
        Update: {
          confidence_score?: number | null
          conversation_type?: string | null
          created_at?: string | null
          id?: string
          input_text?: string
          is_cached?: boolean | null
          metadata?: Json | null
          response_text?: string
          topic?: string | null
          user_id?: string
        }
        Relationships: []
      }
      horoscope_cache: {
        Row: {
          created_at: string | null
          id: string
          prediction_data: NonNullable<Json>
          prediction_date: string
          rashi_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          prediction_data: NonNullable<Json>
          prediction_date?: string
          rashi_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          prediction_data?: NonNullable<Json>
          prediction_date?: string
          rashi_name?: string
        }
        Relationships: []
      }
      ingestion_runs: {
        Row: {
          duration_ms: number | null
          error_count: number
          finished_at: string | null
          id: string
          inserted_count: number
          log: Json | null
          skipped_count: number
          source: string
          started_at: string
          status: string
          trigger_kind: string
          updated_count: number
        }
        ComputedFields: never
        Insert: {
          duration_ms?: number | null
          error_count?: number
          finished_at?: string | null
          id?: string
          inserted_count?: number
          log?: Json | null
          skipped_count?: number
          source: string
          started_at?: string
          status?: string
          trigger_kind?: string
          updated_count?: number
        }
        Update: {
          duration_ms?: number | null
          error_count?: number
          finished_at?: string | null
          id?: string
          inserted_count?: number
          log?: Json | null
          skipped_count?: number
          source?: string
          started_at?: string
          status?: string
          trigger_kind?: string
          updated_count?: number
        }
        Relationships: []
      }
      internal_job_tokens: {
        Row: {
          created_at: string
          expires_at: string
          purpose: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          purpose: string
          token?: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          purpose?: string
          token?: string
        }
        Relationships: []
      }
      kundali_match_history: {
        Row: {
          ai_analysis: string | null
          created_at: string | null
          gun_milan_data: Json | null
          id: string
          partner1_dob: string
          partner1_name: string
          partner1_place: string | null
          partner1_rashi: string | null
          partner1_tob: string | null
          partner2_dob: string
          partner2_name: string
          partner2_place: string | null
          partner2_rashi: string | null
          partner2_tob: string | null
          percentage: number | null
          total_score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_analysis?: string | null
          created_at?: string | null
          gun_milan_data?: Json | null
          id?: string
          partner1_dob: string
          partner1_name: string
          partner1_place?: string | null
          partner1_rashi?: string | null
          partner1_tob?: string | null
          partner2_dob: string
          partner2_name: string
          partner2_place?: string | null
          partner2_rashi?: string | null
          partner2_tob?: string | null
          percentage?: number | null
          total_score?: number | null
          user_id: string
        }
        Update: {
          ai_analysis?: string | null
          created_at?: string | null
          gun_milan_data?: Json | null
          id?: string
          partner1_dob?: string
          partner1_name?: string
          partner1_place?: string | null
          partner1_rashi?: string | null
          partner1_tob?: string | null
          partner2_dob?: string
          partner2_name?: string
          partner2_place?: string | null
          partner2_rashi?: string | null
          partner2_tob?: string | null
          percentage?: number | null
          total_score?: number | null
          user_id?: string
        }
        Relationships: []
      }
      mantra_sessions: {
        Row: {
          completed: boolean | null
          count: number
          created_at: string | null
          duration_minutes: number | null
          id: string
          mantra_name: string
          session_date: string | null
          streak_day: number | null
          target_count: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          count?: number
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          mantra_name: string
          session_date?: string | null
          streak_day?: number | null
          target_count?: number | null
          user_id: string
        }
        Update: {
          completed?: boolean | null
          count?: number
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          mantra_name?: string
          session_date?: string | null
          streak_day?: number | null
          target_count?: number | null
          user_id?: string
        }
        Relationships: []
      }
      mantras_library: {
        Row: {
          audio_url: string | null
          benefits: string | null
          best_time: string | null
          bija_mantra: string | null
          created_at: string | null
          deity: string | null
          id: string
          mantra: string
          meaning: string | null
          planet: Database["public"]["Enums"]["planet_type"] | null
          pronunciation: string | null
          repetitions: number | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          benefits?: string | null
          best_time?: string | null
          bija_mantra?: string | null
          created_at?: string | null
          deity?: string | null
          id?: string
          mantra: string
          meaning?: string | null
          planet?: Database["public"]["Enums"]["planet_type"] | null
          pronunciation?: string | null
          repetitions?: number | null
        }
        Update: {
          audio_url?: string | null
          benefits?: string | null
          best_time?: string | null
          bija_mantra?: string | null
          created_at?: string | null
          deity?: string | null
          id?: string
          mantra?: string
          meaning?: string | null
          planet?: Database["public"]["Enums"]["planet_type"] | null
          pronunciation?: string | null
          repetitions?: number | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string | null
          data: Json | null
          id: string
          message: string
          read: boolean | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data?: Json | null
          id?: string
          message: string
          read?: boolean | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          data?: Json | null
          id?: string
          message?: string
          read?: boolean | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      numerology_reports: {
        Row: {
          ai_version: string | null
          birth_number: number | null
          created_at: string | null
          destiny_number: number | null
          detailed_analysis: Json | null
          dob: string
          expression_number: number | null
          id: string
          lucky_color: string | null
          lucky_day: string | null
          lucky_gemstone: string | null
          lucky_mantra: string | null
          name: string
          name_dob_hash: string | null
          personality_number: number | null
          remedies: Json | null
          report_text: string | null
          soul_number: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_version?: string | null
          birth_number?: number | null
          created_at?: string | null
          destiny_number?: number | null
          detailed_analysis?: Json | null
          dob: string
          expression_number?: number | null
          id?: string
          lucky_color?: string | null
          lucky_day?: string | null
          lucky_gemstone?: string | null
          lucky_mantra?: string | null
          name: string
          name_dob_hash?: string | null
          personality_number?: number | null
          remedies?: Json | null
          report_text?: string | null
          soul_number?: number | null
          user_id: string
        }
        Update: {
          ai_version?: string | null
          birth_number?: number | null
          created_at?: string | null
          destiny_number?: number | null
          detailed_analysis?: Json | null
          dob?: string
          expression_number?: number | null
          id?: string
          lucky_color?: string | null
          lucky_day?: string | null
          lucky_gemstone?: string | null
          lucky_mantra?: string | null
          name?: string
          name_dob_hash?: string | null
          personality_number?: number | null
          remedies?: Json | null
          report_text?: string | null
          soul_number?: number | null
          user_id?: string
        }
        Relationships: []
      }
      palm_quality_telemetry: {
        Row: {
          avg_confidence: number
          created_at: string
          detection_rate: number
          device_info: Json | null
          fps: number
          frames_detected: number
          frames_total: number
          id: string
          jitter_px: number
          quality_preset: string
          session_ms: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avg_confidence?: number
          created_at?: string
          detection_rate?: number
          device_info?: Json | null
          fps?: number
          frames_detected?: number
          frames_total?: number
          id?: string
          jitter_px?: number
          quality_preset: string
          session_ms?: number
          user_id?: string | null
        }
        Update: {
          avg_confidence?: number
          created_at?: string
          detection_rate?: number
          device_info?: Json | null
          fps?: number
          frames_detected?: number
          frames_total?: number
          id?: string
          jitter_px?: number
          quality_preset?: string
          session_ms?: number
          user_id?: string | null
        }
        Relationships: []
      }
      palm_reading_history: {
        Row: {
          analysis: NonNullable<Json>
          created_at: string | null
          id: string
          is_shared: boolean | null
          language: string | null
          palm_image_url: string | null
          palm_type: string | null
          user_dob: string | null
          user_id: string
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          analysis: NonNullable<Json>
          created_at?: string | null
          id?: string
          is_shared?: boolean | null
          language?: string | null
          palm_image_url?: string | null
          palm_type?: string | null
          user_dob?: string | null
          user_id: string
          user_name?: string | null
        }
        Update: {
          analysis?: NonNullable<Json>
          created_at?: string | null
          id?: string
          is_shared?: boolean | null
          language?: string | null
          palm_image_url?: string | null
          palm_type?: string | null
          user_dob?: string | null
          user_id?: string
          user_name?: string | null
        }
        Relationships: []
      }
      playlists: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_public: boolean | null
          name: string
          tracks: Json | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          name: string
          tracks?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          name?: string
          tracks?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          likes_count: number | null
          parent_comment_id: string | null
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          likes_count?: number | null
          parent_comment_id?: string | null
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          likes_count?: number | null
          parent_comment_id?: string | null
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          daily_goals: Json | null
          favorite_deities: Json | null
          id: string
          location_data: Json | null
          name: string
          notification_preferences: Json | null
          phone: string | null
          preferred_language: string | null
          spiritual_level: Database["public"]["Enums"]["spiritual_level"] | null
          streak_data: Json | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          daily_goals?: Json | null
          favorite_deities?: Json | null
          id?: string
          location_data?: Json | null
          name: string
          notification_preferences?: Json | null
          phone?: string | null
          preferred_language?: string | null
          spiritual_level?:
            | Database["public"]["Enums"]["spiritual_level"]
            | null
          streak_data?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          daily_goals?: Json | null
          favorite_deities?: Json | null
          id?: string
          location_data?: Json | null
          name?: string
          notification_preferences?: Json | null
          phone?: string | null
          preferred_language?: string | null
          spiritual_level?:
            | Database["public"]["Enums"]["spiritual_level"]
            | null
          streak_data?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      qa_results: {
        Row: {
          created_at: string
          details: Json | null
          duration_ms: number | null
          error: string | null
          id: string
          run_id: string
          status: string
          suite: string
          test_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          duration_ms?: number | null
          error?: string | null
          id?: string
          run_id: string
          status: string
          suite: string
          test_name: string
        }
        Update: {
          created_at?: string
          details?: Json | null
          duration_ms?: number | null
          error?: string | null
          id?: string
          run_id?: string
          status?: string
          suite?: string
          test_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_results_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "qa_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_runs: {
        Row: {
          duration_ms: number | null
          failed: number
          finished_at: string | null
          id: string
          passed: number
          skipped: number
          started_at: string
          status: string
          total: number
          trigger_kind: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          duration_ms?: number | null
          failed?: number
          finished_at?: string | null
          id?: string
          passed?: number
          skipped?: number
          started_at?: string
          status?: string
          total?: number
          trigger_kind?: string
          triggered_by?: string | null
        }
        Update: {
          duration_ms?: number | null
          failed?: number
          finished_at?: string | null
          id?: string
          passed?: number
          skipped?: number
          started_at?: string
          status?: string
          total?: number
          trigger_kind?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string
          points_awarded: number | null
          referral_code: string
          referred_user_id: string | null
          referrer_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          points_awarded?: number | null
          referral_code: string
          referred_user_id?: string | null
          referrer_id: string
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          points_awarded?: number | null
          referral_code?: string
          referred_user_id?: string | null
          referrer_id?: string
          status?: string
        }
        Relationships: []
      }
      saints: {
        Row: {
          ai_model_fine_tuned: boolean | null
          audio_samples: Json | null
          biography: string | null
          birth_year: number | null
          created_at: string | null
          death_year: number | null
          famous_quotes: Json | null
          id: string
          image_url: string | null
          key_teachings: string | null
          name: string
          personality_traits: Json | null
          primary_language: string | null
          regional_names: Json | null
          tradition: string | null
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          ai_model_fine_tuned?: boolean | null
          audio_samples?: Json | null
          biography?: string | null
          birth_year?: number | null
          created_at?: string | null
          death_year?: number | null
          famous_quotes?: Json | null
          id?: string
          image_url?: string | null
          key_teachings?: string | null
          name: string
          personality_traits?: Json | null
          primary_language?: string | null
          regional_names?: Json | null
          tradition?: string | null
          verified?: boolean | null
        }
        Update: {
          ai_model_fine_tuned?: boolean | null
          audio_samples?: Json | null
          biography?: string | null
          birth_year?: number | null
          created_at?: string | null
          death_year?: number | null
          famous_quotes?: Json | null
          id?: string
          image_url?: string | null
          key_teachings?: string | null
          name?: string
          personality_traits?: Json | null
          primary_language?: string | null
          regional_names?: Json | null
          tradition?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
      scripture_chapters: {
        Row: {
          audio_url: string | null
          chapter_number: number
          content: string
          created_at: string | null
          id: string
          scripture_id: string | null
          summary: string | null
          title: string
          verse_count: number | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          chapter_number: number
          content: string
          created_at?: string | null
          id?: string
          scripture_id?: string | null
          summary?: string | null
          title: string
          verse_count?: number | null
        }
        Update: {
          audio_url?: string | null
          chapter_number?: number
          content?: string
          created_at?: string | null
          id?: string
          scripture_id?: string | null
          summary?: string | null
          title?: string
          verse_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "scripture_chapters_scripture_id_fkey"
            columns: ["scripture_id"]
            isOneToOne: false
            referencedRelation: "scriptures"
            referencedColumns: ["id"]
          },
        ]
      }
      scriptures: {
        Row: {
          audio_url: string | null
          author: string | null
          created_at: string | null
          description: string | null
          difficulty_level:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          estimated_reading_time: number | null
          id: string
          language: string | null
          pdf_url: string | null
          summary: string | null
          title: string
          total_chapters: number | null
          tradition: string | null
          type: Database["public"]["Enums"]["scripture_type"] | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          author?: string | null
          created_at?: string | null
          description?: string | null
          difficulty_level?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          estimated_reading_time?: number | null
          id?: string
          language?: string | null
          pdf_url?: string | null
          summary?: string | null
          title: string
          total_chapters?: number | null
          tradition?: string | null
          type?: Database["public"]["Enums"]["scripture_type"] | null
        }
        Update: {
          audio_url?: string | null
          author?: string | null
          created_at?: string | null
          description?: string | null
          difficulty_level?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          estimated_reading_time?: number | null
          id?: string
          language?: string | null
          pdf_url?: string | null
          summary?: string | null
          title?: string
          total_chapters?: number | null
          tradition?: string | null
          type?: Database["public"]["Enums"]["scripture_type"] | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          is_public: boolean
          key: string
          updated_at: string | null
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          is_public?: boolean
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          is_public?: boolean
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      spiritual_content: {
        Row: {
          audio_pronunciation: string | null
          category: Database["public"]["Enums"]["content_category"]
          content: string
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string | null
          difficulty_level:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          duration: number | null
          engagement_metrics: Json | null
          id: string
          language: string | null
          media_url: string | null
          related_content: Json | null
          source_id: string | null
          source_type: Database["public"]["Enums"]["content_source_type"]
          summary: string | null
          tags: Json | null
          title: string | null
          transcript: string | null
        }
        ComputedFields: never
        Insert: {
          audio_pronunciation?: string | null
          category: Database["public"]["Enums"]["content_category"]
          content: string
          content_type: Database["public"]["Enums"]["content_type"]
          created_at?: string | null
          difficulty_level?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          duration?: number | null
          engagement_metrics?: Json | null
          id?: string
          language?: string | null
          media_url?: string | null
          related_content?: Json | null
          source_id?: string | null
          source_type: Database["public"]["Enums"]["content_source_type"]
          summary?: string | null
          tags?: Json | null
          title?: string | null
          transcript?: string | null
        }
        Update: {
          audio_pronunciation?: string | null
          category?: Database["public"]["Enums"]["content_category"]
          content?: string
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string | null
          difficulty_level?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          duration?: number | null
          engagement_metrics?: Json | null
          id?: string
          language?: string | null
          media_url?: string | null
          related_content?: Json | null
          source_id?: string | null
          source_type?: Database["public"]["Enums"]["content_source_type"]
          summary?: string | null
          tags?: Json | null
          title?: string | null
          transcript?: string | null
        }
        Relationships: []
      }
      spiritual_faqs: {
        Row: {
          ai_generated: boolean | null
          answer: string
          category: Database["public"]["Enums"]["faq_category"]
          created_at: string | null
          difficulty_level:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          id: string
          language: string | null
          popularity_score: number | null
          question: string
          source_references: Json | null
          verified_by_scholar: boolean | null
        }
        ComputedFields: never
        Insert: {
          ai_generated?: boolean | null
          answer: string
          category: Database["public"]["Enums"]["faq_category"]
          created_at?: string | null
          difficulty_level?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          id?: string
          language?: string | null
          popularity_score?: number | null
          question: string
          source_references?: Json | null
          verified_by_scholar?: boolean | null
        }
        Update: {
          ai_generated?: boolean | null
          answer?: string
          category?: Database["public"]["Enums"]["faq_category"]
          created_at?: string | null
          difficulty_level?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          id?: string
          language?: string | null
          popularity_score?: number | null
          question?: string
          source_references?: Json | null
          verified_by_scholar?: boolean | null
        }
        Relationships: []
      }
      spiritual_journey: {
        Row: {
          achievements: Json | null
          badges: Json | null
          consultations_done: number | null
          created_at: string | null
          current_quest: string | null
          experience_points: number | null
          id: string
          karma_score: number | null
          level: number | null
          mantras_chanted: number | null
          reports_generated: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievements?: Json | null
          badges?: Json | null
          consultations_done?: number | null
          created_at?: string | null
          current_quest?: string | null
          experience_points?: number | null
          id?: string
          karma_score?: number | null
          level?: number | null
          mantras_chanted?: number | null
          reports_generated?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          achievements?: Json | null
          badges?: Json | null
          consultations_done?: number | null
          created_at?: string | null
          current_quest?: string | null
          experience_points?: number | null
          id?: string
          karma_score?: number | null
          level?: number | null
          mantras_chanted?: number | null
          reports_generated?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          started_at: string | null
          status: string
          tier: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          started_at?: string | null
          status?: string
          tier?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          started_at?: string | null
          status?: string
          tier?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      temples: {
        Row: {
          booking_enabled: boolean | null
          contact_info: Json | null
          created_at: string | null
          darshan_schedule: Json | null
          description: string | null
          entrance_fee: Json | null
          facilities: Json | null
          history: string | null
          id: string
          image_urls: Json | null
          live_darshan_url: string | null
          location: NonNullable<Json>
          name: string
          primary_deity: string | null
          rating: number | null
          tradition: string | null
          updated_at: string | null
          verified: boolean | null
          visiting_hours: Json | null
          youtube_channel_id: string | null
        }
        ComputedFields: never
        Insert: {
          booking_enabled?: boolean | null
          contact_info?: Json | null
          created_at?: string | null
          darshan_schedule?: Json | null
          description?: string | null
          entrance_fee?: Json | null
          facilities?: Json | null
          history?: string | null
          id?: string
          image_urls?: Json | null
          live_darshan_url?: string | null
          location: NonNullable<Json>
          name: string
          primary_deity?: string | null
          rating?: number | null
          tradition?: string | null
          updated_at?: string | null
          verified?: boolean | null
          visiting_hours?: Json | null
          youtube_channel_id?: string | null
        }
        Update: {
          booking_enabled?: boolean | null
          contact_info?: Json | null
          created_at?: string | null
          darshan_schedule?: Json | null
          description?: string | null
          entrance_fee?: Json | null
          facilities?: Json | null
          history?: string | null
          id?: string
          image_urls?: Json | null
          live_darshan_url?: string | null
          location?: NonNullable<Json>
          name?: string
          primary_deity?: string | null
          rating?: number | null
          tradition?: string | null
          updated_at?: string | null
          verified?: boolean | null
          visiting_hours?: Json | null
          youtube_channel_id?: string | null
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_activities: {
        Row: {
          activity_data: Json | null
          activity_type: Database["public"]["Enums"]["activity_type"]
          created_at: string | null
          id: string
          points_earned: number | null
          streak_contribution: boolean | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_data?: Json | null
          activity_type: Database["public"]["Enums"]["activity_type"]
          created_at?: string | null
          id?: string
          points_earned?: number | null
          streak_contribution?: boolean | null
          user_id: string
        }
        Update: {
          activity_data?: Json | null
          activity_type?: Database["public"]["Enums"]["activity_type"]
          created_at?: string | null
          id?: string
          points_earned?: number | null
          streak_contribution?: boolean | null
          user_id?: string
        }
        Relationships: []
      }
      user_api_usage: {
        Row: {
          call_count: number
          created_at: string | null
          function_name: string
          id: string
          updated_at: string | null
          usage_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          call_count?: number
          created_at?: string | null
          function_name: string
          id?: string
          updated_at?: string | null
          usage_date?: string
          user_id: string
        }
        Update: {
          call_count?: number
          created_at?: string | null
          function_name?: string
          id?: string
          updated_at?: string | null
          usage_date?: string
          user_id?: string
        }
        Relationships: []
      }
      user_challenge_completions: {
        Row: {
          challenge_id: string
          completed_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          completed_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          challenge_id?: string
          completed_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_challenge_completions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "daily_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_favorites: {
        Row: {
          content_id: string
          content_type: string
          created_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          created_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_progress: {
        Row: {
          completed: boolean | null
          content_id: string
          content_type: string
          created_at: string | null
          id: string
          last_accessed: string | null
          last_position: number | null
          progress_percentage: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          content_id: string
          content_type: string
          created_at?: string | null
          id?: string
          last_accessed?: string | null
          last_position?: number | null
          progress_percentage?: number | null
          user_id: string
        }
        Update: {
          completed?: boolean | null
          content_id?: string
          content_type?: string
          created_at?: string | null
          id?: string
          last_accessed?: string | null
          last_position?: number | null
          progress_percentage?: number | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      youtube_shorts_cache: {
        Row: {
          fetched_at: string
          id: string
          query: string
          results: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          id?: string
          query: string
          results?: NonNullable<Json>
        }
        Update: {
          fetched_at?: string
          id?: string
          query?: string
          results?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      profiles_public: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          id: string | null
          name: string | null
          preferred_language: string | null
          spiritual_level: Database["public"]["Enums"]["spiritual_level"] | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          id?: string | null
          name?: string | null
          preferred_language?: string | null
          spiritual_level?:
            | Database["public"]["Enums"]["spiritual_level"]
            | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          id?: string | null
          name?: string | null
          preferred_language?: string | null
          spiritual_level?:
            | Database["public"]["Enums"]["spiritual_level"]
            | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      activity_points: {
        Args: { _activity_type: Database["public"]["Enums"]["activity_type"] }
        Returns: number
      }
      award_activity: {
        Args: {
          _activity_data?: Json
          _activity_type: Database["public"]["Enums"]["activity_type"]
        }
        Returns: Json
      }
      check_and_increment_api_usage: {
        Args: {
          _daily_limit?: number
          _function_name: string
          _user_id: string
        }
        Returns: Json
      }
      complete_daily_challenge: {
        Args: { _challenge_id: string }
        Returns: Json
      }
      consume_job_token: {
        Args: { _purpose: string; _token: string }
        Returns: boolean
      }
      ensure_spiritual_journey: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_community_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      activity_type:
        | "mantra_chant"
        | "scripture_read"
        | "meditation"
        | "darshan"
        | "donation"
        | "community_post"
        | "temple_visit"
      app_role: "admin" | "moderator" | "user"
      audio_category:
        | "mantra"
        | "bhajan"
        | "aarti"
        | "meditation"
        | "story"
        | "discourse"
      content_category:
        | "teaching"
        | "story"
        | "explanation"
        | "ritual"
        | "philosophy"
        | "devotional"
      content_source_type:
        | "saint"
        | "scripture"
        | "youtube"
        | "book"
        | "audio"
        | "user_generated"
      content_type: "text" | "audio" | "video" | "mantra" | "prayer"
      date_type: "fixed" | "lunar" | "solar"
      difficulty_level: "beginner" | "intermediate" | "advanced"
      event_type:
        | "festival"
        | "vrat"
        | "ekadashi"
        | "amavasya"
        | "purnima"
        | "personal"
      faq_category:
        | "rituals"
        | "philosophy"
        | "practices"
        | "festivals"
        | "mantras"
        | "meditation"
      festival_category: "major" | "regional" | "community" | "personal"
      moderation_status: "pending" | "approved" | "rejected"
      planet_type:
        | "sun"
        | "moon"
        | "mars"
        | "mercury"
        | "jupiter"
        | "venus"
        | "saturn"
        | "rahu"
        | "ketu"
      post_type:
        | "text"
        | "image"
        | "video"
        | "audio"
        | "experience"
        | "question"
      rarity_type: "common" | "rare" | "epic" | "legendary"
      scripture_type:
        | "scripture"
        | "commentary"
        | "devotional"
        | "philosophical"
        | "mantra"
      session_type:
        | "pooja_assistant"
        | "meditation_guide"
        | "astrology"
        | "general_spiritual"
        | "saint_specific"
      spiritual_category:
        | "devotion"
        | "experience"
        | "learning"
        | "ritual"
        | "festival"
        | "pilgrimage"
      spiritual_level: "beginner" | "seeker" | "devotee" | "sage"
      visibility_type: "public" | "followers" | "private"
      zodiac_sign:
        | "aries"
        | "taurus"
        | "gemini"
        | "cancer"
        | "leo"
        | "virgo"
        | "libra"
        | "scorpio"
        | "sagittarius"
        | "capricorn"
        | "aquarius"
        | "pisces"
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
      activity_type: [
        "mantra_chant",
        "scripture_read",
        "meditation",
        "darshan",
        "donation",
        "community_post",
        "temple_visit",
      ],
      app_role: ["admin", "moderator", "user"],
      audio_category: [
        "mantra",
        "bhajan",
        "aarti",
        "meditation",
        "story",
        "discourse",
      ],
      content_category: [
        "teaching",
        "story",
        "explanation",
        "ritual",
        "philosophy",
        "devotional",
      ],
      content_source_type: [
        "saint",
        "scripture",
        "youtube",
        "book",
        "audio",
        "user_generated",
      ],
      content_type: ["text", "audio", "video", "mantra", "prayer"],
      date_type: ["fixed", "lunar", "solar"],
      difficulty_level: ["beginner", "intermediate", "advanced"],
      event_type: [
        "festival",
        "vrat",
        "ekadashi",
        "amavasya",
        "purnima",
        "personal",
      ],
      faq_category: [
        "rituals",
        "philosophy",
        "practices",
        "festivals",
        "mantras",
        "meditation",
      ],
      festival_category: ["major", "regional", "community", "personal"],
      moderation_status: ["pending", "approved", "rejected"],
      planet_type: [
        "sun",
        "moon",
        "mars",
        "mercury",
        "jupiter",
        "venus",
        "saturn",
        "rahu",
        "ketu",
      ],
      post_type: ["text", "image", "video", "audio", "experience", "question"],
      rarity_type: ["common", "rare", "epic", "legendary"],
      scripture_type: [
        "scripture",
        "commentary",
        "devotional",
        "philosophical",
        "mantra",
      ],
      session_type: [
        "pooja_assistant",
        "meditation_guide",
        "astrology",
        "general_spiritual",
        "saint_specific",
      ],
      spiritual_category: [
        "devotion",
        "experience",
        "learning",
        "ritual",
        "festival",
        "pilgrimage",
      ],
      spiritual_level: ["beginner", "seeker", "devotee", "sage"],
      visibility_type: ["public", "followers", "private"],
      zodiac_sign: [
        "aries",
        "taurus",
        "gemini",
        "cancer",
        "leo",
        "virgo",
        "libra",
        "scorpio",
        "sagittarius",
        "capricorn",
        "aquarius",
        "pisces",
      ],
    },
  },
} as const
