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
      food_boxes: {
        Row: {
          address: string
          created_at: string
          description: string
          donor_name: string | null
          food_tags: string[]
          id: string
          lat: number
          lng: number
          pickup_from: string
          pickup_to: string
          portions: number
          recurrence: string | null
          restaurant_name: string
          status: string
          suspended: boolean
        }
        Insert: {
          address: string
          created_at?: string
          description: string
          donor_name?: string | null
          food_tags?: string[]
          id?: string
          lat: number
          lng: number
          pickup_from: string
          pickup_to: string
          portions?: number
          recurrence?: string | null
          restaurant_name: string
          status?: string
          suspended?: boolean
        }
        Update: {
          address?: string
          created_at?: string
          description?: string
          donor_name?: string | null
          food_tags?: string[]
          id?: string
          lat?: number
          lng?: number
          pickup_from?: string
          pickup_to?: string
          portions?: number
          recurrence?: string | null
          restaurant_name?: string
          status?: string
          suspended?: boolean
        }
        Relationships: []
      }
      partner_applications: {
        Row: {
          beneficiaries: number | null
          city: string
          contact_name: string
          created_at: string
          email: string
          id: string
          message: string | null
          org_name: string
          org_type: string
          phone: string | null
          status: string
        }
        Insert: {
          beneficiaries?: number | null
          city: string
          contact_name: string
          created_at?: string
          email: string
          id?: string
          message?: string | null
          org_name: string
          org_type: string
          phone?: string | null
          status?: string
        }
        Update: {
          beneficiaries?: number | null
          city?: string
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          org_name?: string
          org_type?: string
          phone?: string | null
          status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          nome: string | null
          phone: string
          ruolo: string
        }
        Insert: {
          created_at?: string
          id: string
          nome?: string | null
          phone: string
          ruolo?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string | null
          phone?: string
          ruolo?: string
        }
        Relationships: []
      }
      reservations: {
        Row: {
          created_at: string
          food_box_id: string
          id: string
          pickup_code: string | null
          reserver_email: string
          reserver_name: string
          reserver_role: string
          status: string
        }
        Insert: {
          created_at?: string
          food_box_id: string
          id?: string
          pickup_code?: string | null
          reserver_email: string
          reserver_name: string
          reserver_role: string
          status?: string
        }
        Update: {
          created_at?: string
          food_box_id?: string
          id?: string
          pickup_code?: string | null
          reserver_email?: string
          reserver_name?: string
          reserver_role?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_food_box_id_fkey"
            columns: ["food_box_id"]
            isOneToOne: false
            referencedRelation: "food_boxes"
            referencedColumns: ["id"]
          },
        ]
      }
      reserver_status: {
        Row: {
          consecutive_no_shows: number
          created_at: string
          email: string
          suspended_until: string | null
          updated_at: string
        }
        Insert: {
          consecutive_no_shows?: number
          created_at?: string
          email: string
          suspended_until?: string | null
          updated_at?: string
        }
        Update: {
          consecutive_no_shows?: number
          created_at?: string
          email?: string
          suspended_until?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      expire_stale_reservations: { Args: never; Returns: number }
      get_my_reservations: {
        Args: { p_email: string }
        Returns: {
          created_at: string
          food_box_id: string
          id: string
          pickup_code: string | null
          reserver_email: string
          reserver_name: string
          reserver_role: string
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "reservations"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_reservation_for_pickup: {
        Args: { p_pickup_code: string; p_reservation_id: string }
        Returns: {
          address: string
          created_at: string
          description: string
          id: string
          pickup_from: string
          pickup_to: string
          portions: number
          reserver_name: string
          reserver_role: string
          restaurant_name: string
          status: string
        }[]
      }
      get_reserver_limits: {
        Args: { p_email: string }
        Returns: {
          consecutive_no_shows: number
          reservations_today: number
          suspended_until: string
        }[]
      }
      reserve_food_box: {
        Args: {
          p_box_id: string
          p_email: string
          p_name: string
          p_role: string
        }
        Returns: {
          pickup_code: string
          reservation_id: string
        }[]
      }
      update_reservation_status: {
        Args: {
          p_next_status: string
          p_pickup_code: string
          p_reservation_id: string
        }
        Returns: {
          created_at: string
          food_box_id: string
          id: string
          pickup_code: string | null
          reserver_email: string
          reserver_name: string
          reserver_role: string
          status: string
        }
        SetofOptions: {
          from: "*"
          to: "reservations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
