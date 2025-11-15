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
    PostgrestVersion: "13.0.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      albums: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      committees: {
        Row: {
          created_at: string | null
          designation: string
          id: string
          image: string
          name: string
          order: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          designation: string
          id?: string
          image: string
          name: string
          order: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          designation?: string
          id?: string
          image?: string
          name?: string
          order?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      event_attendees: {
        Row: {
          event_id: string
          user_id: string
        }
        Insert: {
          event_id: string
          user_id: string
        }
        Update: {
          event_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_payments: {
        Row: {
          amount: number
          created_at: string | null
          event_id: string
          id: string
          payment_method: string
          proof: string | null
          status: Database["public"]["Enums"]["payment_status"] | null
          transaction_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          event_id: string
          id?: string
          payment_method: string
          proof?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          transaction_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          event_id?: string
          id?: string
          payment_method?: string
          proof?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          transaction_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          created_at: string | null
          date: string
          description: string
          id: string
          image: string
          is_paid: boolean | null
          location: string
          membership_required: string | null
          organizer_id: string
          price: number | null
          title: string
          updated_at: string | null
        }
        Insert: {
          capacity?: number | null
          created_at?: string | null
          date: string
          description: string
          id?: string
          image: string
          is_paid?: boolean | null
          location: string
          membership_required?: string | null
          organizer_id: string
          price?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          capacity?: number | null
          created_at?: string | null
          date?: string
          description?: string
          id?: string
          image?: string
          is_paid?: boolean | null
          location?: string
          membership_required?: string | null
          organizer_id?: string
          price?: number | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      gallery: {
        Row: {
          album_id: string | null
          category: string
          created_at: string | null
          id: string
          image: string
          order: number | null
          title: string
          updated_at: string | null
        }
        Insert: {
          album_id?: string | null
          category: string
          created_at?: string | null
          id?: string
          image: string
          order?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          album_id?: string | null
          category?: string
          created_at?: string | null
          id?: string
          image?: string
          order?: number | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gallery_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_tiers: {
        Row: {
          amount: number
          benefits: string[] | null
          created_at: string | null
          description: string | null
          id: string
          name: string
          period: Database["public"]["Enums"]["billing_period"]
          type: Database["public"]["Enums"]["membership_type"]
          updated_at: string | null
        }
        Insert: {
          amount: number
          benefits?: string[] | null
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          period: Database["public"]["Enums"]["billing_period"]
          type: Database["public"]["Enums"]["membership_type"]
          updated_at?: string | null
        }
        Update: {
          amount?: number
          benefits?: string[] | null
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          period?: Database["public"]["Enums"]["billing_period"]
          type?: Database["public"]["Enums"]["membership_type"]
          updated_at?: string | null
        }
        Relationships: []
      }
      memberships: {
        Row: {
          amount: number
          created_at: string | null
          end_date: string | null
          id: string
          payment_details: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          payment_proof: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["membership_status"] | null
          tier_id: string
          transaction_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          end_date?: string | null
          id?: string
          payment_details?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_proof?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["membership_status"] | null
          tier_id: string
          transaction_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          end_date?: string | null
          id?: string
          payment_details?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_proof?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["membership_status"] | null
          tier_id?: string
          transaction_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "membership_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          message: string
          read: boolean | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          read?: boolean | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          read?: boolean | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      payment_info: {
        Row: {
          bank_info: string | null
          bkash_info: string | null
          created_at: string | null
          id: string
          nagad_info: string | null
          rocket_info: string | null
          updated_at: string | null
        }
        Insert: {
          bank_info?: string | null
          bkash_info?: string | null
          created_at?: string | null
          id?: string
          nagad_info?: string | null
          rocket_info?: string | null
          updated_at?: string | null
        }
        Update: {
          bank_info?: string | null
          bkash_info?: string | null
          created_at?: string | null
          id?: string
          nagad_info?: string | null
          rocket_info?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          birthday: string | null
          created_at: string | null
          designation: string | null
          employer_address: string | null
          employer_name: string | null
          father_name: string | null
          id: string
          membership_status:
            | Database["public"]["Enums"]["membership_status"]
            | null
          membership_type: Database["public"]["Enums"]["membership_type"] | null
          mobile_number: string | null
          mother_name: string | null
          name: string | null
          nationality: string | null
          occupation: string | null
          passing_year: number | null
          permanent_address: string | null
          photo: string | null
          present_address: string | null
          reference: string | null
          religion: string | null
          role: Database["public"]["Enums"]["role"] | null
          signature: string | null
          social_links: Json | null
          ssc_reg_number: string | null
          ssc_roll_number: string | null
          status: Database["public"]["Enums"]["user_status"] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          birthday?: string | null
          created_at?: string | null
          designation?: string | null
          employer_address?: string | null
          employer_name?: string | null
          father_name?: string | null
          id?: string
          membership_status?:
            | Database["public"]["Enums"]["membership_status"]
            | null
          membership_type?:
            | Database["public"]["Enums"]["membership_type"]
            | null
          mobile_number?: string | null
          mother_name?: string | null
          name?: string | null
          nationality?: string | null
          occupation?: string | null
          passing_year?: number | null
          permanent_address?: string | null
          photo?: string | null
          present_address?: string | null
          reference?: string | null
          religion?: string | null
          role?: Database["public"]["Enums"]["role"] | null
          signature?: string | null
          social_links?: Json | null
          ssc_reg_number?: string | null
          ssc_roll_number?: string | null
          status?: Database["public"]["Enums"]["user_status"] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          birthday?: string | null
          created_at?: string | null
          designation?: string | null
          employer_address?: string | null
          employer_name?: string | null
          father_name?: string | null
          id?: string
          membership_status?:
            | Database["public"]["Enums"]["membership_status"]
            | null
          membership_type?:
            | Database["public"]["Enums"]["membership_type"]
            | null
          mobile_number?: string | null
          mother_name?: string | null
          name?: string | null
          nationality?: string | null
          occupation?: string | null
          passing_year?: number | null
          permanent_address?: string | null
          photo?: string | null
          present_address?: string | null
          reference?: string | null
          religion?: string | null
          role?: Database["public"]["Enums"]["role"] | null
          signature?: string | null
          social_links?: Json | null
          ssc_reg_number?: string | null
          ssc_roll_number?: string | null
          status?: Database["public"]["Enums"]["user_status"] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: { user_uuid: string }; Returns: boolean }
      is_event_organizer: { Args: { event_uuid: string }; Returns: boolean }
      owns_resource: { Args: { resource_user_id: string }; Returns: boolean }
    }
    Enums: {
      billing_period: "WEEKLY" | "MONTHLY" | "YEARLY" | "ONE_TIME"
      membership_status: "ACTIVE" | "EXPIRED" | "PENDING" | "CANCELLED"
      membership_type: "GENERAL" | "HONORABLE" | "LIFETIME"
      notification_type: "EVENT" | "MEMBERSHIP" | "SYSTEM"
      payment_method: "BANK" | "BKASH" | "NAGAD" | "ROCKET"
      payment_status: "PENDING" | "APPROVED" | "REJECTED"
      role: "ADMIN" | "ALUMNI"
      user_status:
        | "PENDING"
        | "VERIFIED"
        | "REJECTED"
        | "INPROGRESS"
        | "PAYMENT_PENDING"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      billing_period: ["WEEKLY", "MONTHLY", "YEARLY", "ONE_TIME"],
      membership_status: ["ACTIVE", "EXPIRED", "PENDING", "CANCELLED"],
      membership_type: ["GENERAL", "HONORABLE", "LIFETIME"],
      notification_type: ["EVENT", "MEMBERSHIP", "SYSTEM"],
      payment_method: ["BANK", "BKASH", "NAGAD", "ROCKET"],
      payment_status: ["PENDING", "APPROVED", "REJECTED"],
      role: ["ADMIN", "ALUMNI"],
      user_status: [
        "PENDING",
        "VERIFIED",
        "REJECTED",
        "INPROGRESS",
        "PAYMENT_PENDING",
      ],
    },
  },
} as const
