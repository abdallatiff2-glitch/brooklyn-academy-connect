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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          child_name: string
          class_applying: string
          created_at: string
          date_of_birth: string | null
          email: string | null
          id: string
          notes: string | null
          parent_name: string
          phone: string
          previous_school: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          child_name: string
          class_applying: string
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          id?: string
          notes?: string | null
          parent_name: string
          phone: string
          previous_school?: string | null
          status?: string
        }
        Update: {
          child_name?: string
          class_applying?: string
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          id?: string
          notes?: string | null
          parent_name?: string
          phone?: string
          previous_school?: string | null
          status?: string
        }
        Relationships: []
      }
      fee_accounts: {
        Row: {
          amount_due: number
          created_at: string
          id: string
          notes: string
          student_class: string
          student_id: string | null
          student_name: string
          term: string
          year: number
        }
        ComputedFields: never
        Insert: {
          amount_due: number
          created_at?: string
          id?: string
          notes?: string
          student_class: string
          student_id?: string | null
          student_name: string
          term: string
          year: number
        }
        Update: {
          amount_due?: number
          created_at?: string
          id?: string
          notes?: string
          student_class?: string
          student_id?: string | null
          student_name?: string
          term?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "fee_accounts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_payments: {
        Row: {
          amount: number
          created_at: string
          fee_account_id: string
          id: string
          method: string
          notes: string
          paid_on: string
          reference: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          fee_account_id: string
          id?: string
          method?: string
          notes?: string
          paid_on?: string
          reference?: string
        }
        Update: {
          amount?: number
          created_at?: string
          fee_account_id?: string
          id?: string
          method?: string
          notes?: string
          paid_on?: string
          reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_payments_fee_account_id_fkey"
            columns: ["fee_account_id"]
            isOneToOne: false
            referencedRelation: "fee_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      main_administrators: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          student_class: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          student_class?: string | null
          username?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          student_class?: string | null
          username?: string | null
        }
        Relationships: []
      }
      results: {
        Row: {
          created_at: string
          grade: string | null
          id: string
          marks: number
          remarks: string | null
          student_id: string
          subject: string
          term: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          grade?: string | null
          id?: string
          marks: number
          remarks?: string | null
          student_id: string
          subject: string
          term: string
          year: number
        }
        Update: {
          created_at?: string
          grade?: string | null
          id?: string
          marks?: number
          remarks?: string | null
          student_id?: string
          subject?: string
          term?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "results_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      school_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string
          id: string
          notes: string
          payee: string
          reference: string
          spent_on: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          description: string
          id?: string
          notes?: string
          payee?: string
          reference?: string
          spent_on?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          notes?: string
          payee?: string
          reference?: string
          spent_on?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          application_id: string | null
          created_at: string
          date_of_birth: string | null
          emergency_contact: string
          full_name: string
          health_notes: string
          id: string
          notes: string
          parent_email: string
          parent_name: string
          parent_phone: string
          profile_id: string | null
          residence: string
          student_class: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact?: string
          full_name: string
          health_notes?: string
          id?: string
          notes?: string
          parent_email?: string
          parent_name?: string
          parent_phone?: string
          profile_id?: string | null
          residence?: string
          student_class: string
        }
        Update: {
          application_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact?: string
          full_name?: string
          health_notes?: string
          id?: string
          notes?: string
          parent_email?: string
          parent_name?: string
          parent_phone?: string
          profile_id?: string | null
          residence?: string
          student_class?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_main_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      set_account_role: {
        Args: {
          new_role: Database["public"]["Enums"]["app_role"]
          target_user: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "student" | "staff"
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
      app_role: ["admin", "student", "staff"],
    },
  },
} as const
