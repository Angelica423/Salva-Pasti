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
      crediti_spesa: {
        Row: {
          ambiente: string
          assegnato_at: string | null
          associazione_id: string | null
          citta: string
          codice_qr: string
          created_at: string
          donazione_id: string
          id: string
          importo_centesimi: number
          negozio_id: string | null
          scade_at: string | null
          stato: string
          utilizzato_at: string | null
        }
        Insert: {
          ambiente?: string
          assegnato_at?: string | null
          associazione_id?: string | null
          citta: string
          codice_qr?: string
          created_at?: string
          donazione_id: string
          id?: string
          importo_centesimi: number
          negozio_id?: string | null
          scade_at?: string | null
          stato?: string
          utilizzato_at?: string | null
        }
        Update: {
          ambiente?: string
          assegnato_at?: string | null
          associazione_id?: string | null
          citta?: string
          codice_qr?: string
          created_at?: string
          donazione_id?: string
          id?: string
          importo_centesimi?: number
          negozio_id?: string | null
          scade_at?: string | null
          stato?: string
          utilizzato_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crediti_spesa_associazione_id_fkey"
            columns: ["associazione_id"]
            isOneToOne: false
            referencedRelation: "partner_spesa_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crediti_spesa_donazione_id_fkey"
            columns: ["donazione_id"]
            isOneToOne: true
            referencedRelation: "donazioni"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crediti_spesa_negozio_id_fkey"
            columns: ["negozio_id"]
            isOneToOne: false
            referencedRelation: "partner_spesa_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      donazioni: {
        Row: {
          ambiente: string
          citta: string
          created_at: string
          id: string
          importo_centesimi: number
          stato: string
          stripe_session_id: string
          valuta: string
        }
        Insert: {
          ambiente?: string
          citta: string
          created_at?: string
          id?: string
          importo_centesimi: number
          stato?: string
          stripe_session_id: string
          valuta?: string
        }
        Update: {
          ambiente?: string
          citta?: string
          created_at?: string
          id?: string
          importo_centesimi?: number
          stato?: string
          stripe_session_id?: string
          valuta?: string
        }
        Relationships: []
      }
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
      partner_spesa_accounts: {
        Row: {
          attivo: boolean
          citta: string
          code_hash: string
          created_at: string
          id: string
          nome: string
          tipo: string
        }
        Insert: {
          attivo?: boolean
          citta: string
          code_hash: string
          created_at?: string
          id?: string
          nome: string
          tipo: string
        }
        Update: {
          attivo?: boolean
          citta?: string
          code_hash?: string
          created_at?: string
          id?: string
          nome?: string
          tipo?: string
        }
        Relationships: []
      }
      partner_spesa_login_limits: {
        Row: {
          attempts: number
          key_hash: string
          window_start: string
        }
        Insert: {
          attempts?: number
          key_hash: string
          window_start?: string
        }
        Update: {
          attempts?: number
          key_hash?: string
          window_start?: string
        }
        Relationships: []
      }
      partner_spesa_sessions: {
        Row: {
          expires_at: string
          partner_id: string
          token_hash: string
        }
        Insert: {
          expires_at?: string
          partner_id: string
          token_hash: string
        }
        Update: {
          expires_at?: string
          partner_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_spesa_sessions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_spesa_accounts"
            referencedColumns: ["id"]
          },
        ]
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
      assign_spesa_credit: {
        Args: { p_credit_id: string; p_token: string }
        Returns: string
      }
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
      issue_partner_spesa_code: {
        Args: { p_citta: string; p_nome: string; p_tipo?: string }
        Returns: {
          access_code: string
          partner_id: string
        }[]
      }
      login_partner_spesa: {
        Args: { p_code: string; p_key: string }
        Returns: Json
      }
      logout_partner_spesa: { Args: { p_token: string }; Returns: undefined }
      partner_spesa_dashboard: {
        Args: { p_page?: number; p_token: string }
        Returns: Json
      }
      partner_spesa_identity: {
        Args: { p_token: string }
        Returns: {
          attivo: boolean
          citta: string
          code_hash: string
          created_at: string
          id: string
          nome: string
          tipo: string
        }
        SetofOptions: {
          from: "*"
          to: "partner_spesa_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      redeem_spesa_credit: {
        Args: { p_confirm?: boolean; p_qr: string; p_token: string }
        Returns: Json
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
