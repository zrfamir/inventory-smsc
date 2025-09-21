export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      checklist_items: {
        Row: {
          confirmation_notes: string | null
          created_at: string
          discrepancy_amount: number | null
          discrepancy_reason: string | null
          discrepancy_type: string | null
          id: string
          inventory_item_id: number
          is_verified: boolean
          location_id: string
          location_name: string
          photo_url: string | null
          physical_count: number | null
          requires_recount: boolean | null
          session_id: string
          system_quantity: number
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          confirmation_notes?: string | null
          created_at?: string
          discrepancy_amount?: number | null
          discrepancy_reason?: string | null
          discrepancy_type?: string | null
          id?: string
          inventory_item_id: number
          is_verified?: boolean
          location_id: string
          location_name: string
          photo_url?: string | null
          physical_count?: number | null
          requires_recount?: boolean | null
          session_id: string
          system_quantity?: number
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          confirmation_notes?: string | null
          created_at?: string
          discrepancy_amount?: number | null
          discrepancy_reason?: string | null
          discrepancy_type?: string | null
          id?: string
          inventory_item_id?: number
          is_verified?: boolean
          location_id?: string
          location_name?: string
          photo_url?: string | null
          physical_count?: number | null
          requires_recount?: boolean | null
          session_id?: string
          system_quantity?: number
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checklist_items_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checklist_items_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "checklist_analytics"
            referencedColumns: ["session_id"]
          },
          {
            foreignKeyName: "checklist_items_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "checklist_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      checklist_sessions: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string | null
          id: string
          items_with_discrepancies: number | null
          notes: string | null
          session_name: string
          started_at: string
          status: string
          total_items: number | null
          updated_at: string
          verified_items: number | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          items_with_discrepancies?: number | null
          notes?: string | null
          session_name: string
          started_at?: string
          status?: string
          total_items?: number | null
          updated_at?: string
          verified_items?: number | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          items_with_discrepancies?: number | null
          notes?: string | null
          session_name?: string
          started_at?: string
          status?: string
          total_items?: number | null
          updated_at?: string
          verified_items?: number | null
        }
        Relationships: []
      }
      discrepancy_reasons: {
        Row: {
          category: string
          created_at: string
          id: string
          last_used_at: string
          reason: string
          usage_count: number
        }
        Insert: {
          category?: string
          created_at?: string
          id?: string
          last_used_at?: string
          reason: string
          usage_count?: number
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          last_used_at?: string
          reason?: string
          usage_count?: number
        }
        Relationships: []
      }
      inventory_adjustments: {
        Row: {
          adjusted_by: string
          adjustment_type: string
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          checklist_item_id: string | null
          created_at: string
          id: string
          inventory_item_id: number
          item_name: string
          new_quantity: number
          notes: string | null
          old_quantity: number
          reason: string
          requires_approval: boolean
          session_id: string | null
        }
        Insert: {
          adjusted_by: string
          adjustment_type: string
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          checklist_item_id?: string | null
          created_at?: string
          id?: string
          inventory_item_id: number
          item_name: string
          new_quantity: number
          notes?: string | null
          old_quantity: number
          reason: string
          requires_approval?: boolean
          session_id?: string | null
        }
        Update: {
          adjusted_by?: string
          adjustment_type?: string
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          checklist_item_id?: string | null
          created_at?: string
          id?: string
          inventory_item_id?: number
          item_name?: string
          new_quantity?: number
          notes?: string | null
          old_quantity?: number
          reason?: string
          requires_approval?: boolean
          session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_adjustments_checklist_item_id_fkey"
            columns: ["checklist_item_id"]
            isOneToOne: false
            referencedRelation: "checklist_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_adjustments_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_adjustments_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "checklist_analytics"
            referencedColumns: ["session_id"]
          },
          {
            foreignKeyName: "inventory_adjustments_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "checklist_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_items: {
        Row: {
          brand: string | null
          category: string
          created_at: string | null
          description: string | null
          id: number
          item_id: string
          location: string
          low_stock_threshold: number | null
          name: string
          part_number: string | null
          quantity: number
          stock_alert_enabled: boolean
          sub_location: string | null
          updated_at: string | null
        }
        Insert: {
          brand?: string | null
          category: string
          created_at?: string | null
          description?: string | null
          id?: number
          item_id: string
          location: string
          low_stock_threshold?: number | null
          name: string
          part_number?: string | null
          quantity?: number
          stock_alert_enabled?: boolean
          sub_location?: string | null
          updated_at?: string | null
        }
        Update: {
          brand?: string | null
          category?: string
          created_at?: string | null
          description?: string | null
          id?: number
          item_id?: string
          location?: string
          low_stock_threshold?: number | null
          name?: string
          part_number?: string | null
          quantity?: number
          stock_alert_enabled?: boolean
          sub_location?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      inventory_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          inventory_item_id: number
          new_quantity: number
          notes: string | null
          old_quantity: number
          session_id: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          inventory_item_id: number
          new_quantity: number
          notes?: string | null
          old_quantity: number
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          inventory_item_id?: number
          new_quantity?: number
          notes?: string | null
          old_quantity?: number
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_logs_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "checklist_analytics"
            referencedColumns: ["session_id"]
          },
          {
            foreignKeyName: "inventory_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "checklist_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      item_locations: {
        Row: {
          created_at: string
          id: string
          item_template_id: string
          location: string
          low_stock_threshold: number | null
          quantity: number
          sub_location: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_template_id: string
          location: string
          low_stock_threshold?: number | null
          quantity?: number
          sub_location?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_template_id?: string
          location?: string
          low_stock_threshold?: number | null
          quantity?: number
          sub_location?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "item_locations_item_template_id_fkey"
            columns: ["item_template_id"]
            isOneToOne: false
            referencedRelation: "item_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      item_templates: {
        Row: {
          brand: string | null
          category: string
          created_at: string
          description: string | null
          id: string
          item_id: string
          name: string
          part_number: string | null
          stock_alert_enabled: boolean
          updated_at: string
        }
        Insert: {
          brand?: string | null
          category: string
          created_at?: string
          description?: string | null
          id?: string
          item_id: string
          name: string
          part_number?: string | null
          stock_alert_enabled?: boolean
          updated_at?: string
        }
        Update: {
          brand?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          item_id?: string
          name?: string
          part_number?: string | null
          stock_alert_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      checklist_analytics: {
        Row: {
          avg_discrepancy: number | null
          common_reasons: string | null
          completed_at: string | null
          major_discrepancies: number | null
          minor_discrepancies: number | null
          perfect_matches: number | null
          session_id: string | null
          session_name: string | null
          started_at: string | null
          status: string | null
          total_items_checked: number | null
          verified_count: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      [_ in never]: never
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
  public: {
    Enums: {},
  },
} as const
