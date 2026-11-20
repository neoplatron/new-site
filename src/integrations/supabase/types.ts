export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]


// Hand-written until `supabase gen types` is re-run: builds Insert/Update from Row.
type Tbl<R, Req extends keyof R = never> = {
  Row: R
  Insert: Pick<R, Req> & Partial<Omit<R, Req>>
  Update: Partial<R>
  Relationships: []
}
export type PartnerType = 'dealer' | 'distributor' | 'franchise'
export type PartnerRow = {
  id: string; type: PartnerType; business_name: string; contact_person: string | null
  mobile: string | null; email: string | null; address: string | null; city: string | null
  state: string | null; gst_number: string | null; seller_code: string; parent_id: string | null
  status: 'active' | 'inactive'; user_id: string | null; login_email: string | null
  permission_overrides: { [key: string]: boolean }; moq_override: number | null
  low_stock_threshold: number | null; notes: string | null; created_by: string | null
  created_at: string; updated_at: string
}
export type ProductRow = { id: string; name: string; sku: string | null; active: boolean; sort: number; created_at: string }
export type PartnerTypeSettingsRow = {
  type: PartnerType; permissions: { [key: string]: boolean }; default_moq: number | null
  default_low_stock: number; updated_at: string
}
export type PartnerSaleRow = {
  id: string; partner_id: string; product_id: string | null; quantity: number; sold_at: string
  source: 'manual' | 'warranty'; warranty_id: string | null; kit_serial_number: string | null; product_label: string | null
  invoice_number: string | null; invoice_date: string | null; customer_name: string | null
  customer_mobile: string | null; vehicle_number: string | null; notes: string | null
  created_by: string | null; created_at: string
}
export type OrderStatus = 'submitted' | 'received' | 'processing' | 'dispatched' | 'delivered' | 'cancelled'
export type PurchaseOrderRow = {
  id: string; order_number: string; partner_id: string; status: OrderStatus; notes: string | null
  created_by: string | null; created_at: string; updated_at: string; delivered_at: string | null
}
export type PurchaseOrderItemRow = { id: string; order_id: string; product_id: string; quantity: number }
export type PurchaseOrderEventRow = {
  id: string; order_id: string; status: string | null; note: string | null
  created_by: string | null; created_by_email: string | null; created_at: string
}
export type StockKind = 'opening' | 'order_delivered' | 'sale' | 'adjustment' | 'return'
export type StockMovementRow = {
  id: string; partner_id: string; product_id: string; qty: number; kind: StockKind
  ref_id: string | null; note: string | null; created_by: string | null; created_at: string
}
export type ProspectCategory = 'garage' | 'workshop' | 'dealership' | 'accessories_shop' | 'other'
export type ProspectStage = 'new' | 'contacted' | 'interested' | 'follow_up' | 'not_interested' | 'onboarding' | 'converted'
export type ProspectRow = {
  id: string; business_name: string; contact_person: string | null; mobile: string | null
  address: string | null; city: string | null; state: string | null; category: ProspectCategory
  assigned_to: string | null; stage: ProspectStage; notes: string | null; next_followup_at: string | null
  last_visited_at: string | null; converted_partner_id: string | null; created_by: string | null
  created_at: string; updated_at: string
}
export type VisitOutcome = 'successful' | 'rejected' | 'pending'
export type VisitVerification = 'pending' | 'approved' | 'rejected'
export type FieldVisitRow = {
  id: string; prospect_id: string; executive_id: string; executive_email: string | null
  checked_in_at: string; lat: number; lng: number; accuracy_m: number | null; photo_path: string | null
  outcome: VisitOutcome; summary: string | null; remarks: string | null; followup_required: boolean
  next_followup_at: string | null; verification: VisitVerification; verified_by: string | null
  verified_at: string | null; verify_note: string | null; created_at: string
}

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      warranty_claims: {
        Row: {
          created_at: string
          customer_name: string
          email: string
          id: string
          issue_description: string
          phone: string
          status: string | null
          warranty_id: string
        }
        Insert: {
          created_at?: string
          customer_name: string
          email: string
          id?: string
          issue_description: string
          phone: string
          status?: string | null
          warranty_id: string
        }
        Update: {
          created_at?: string
          customer_name?: string
          email?: string
          id?: string
          issue_description?: string
          phone?: string
          status?: string | null
          warranty_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "warranty_claims_warranty_id_fkey"
            columns: ["warranty_id"]
            isOneToOne: false
            referencedRelation: "warranty_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      sellers: {
        Row: {
          id: string
          name: string
          seller_code: string
          address: string | null
          phone: string | null
          email: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          seller_code: string
          address?: string | null
          phone?: string | null
          email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          seller_code?: string
          address?: string | null
          phone?: string | null
          email?: string | null
          created_at?: string
        }
        Relationships: []
      }
      warranty_registrations: {
        Row: {
          city: string
          created_at: string
          customer_address: string
          customer_name: string
          email: string
          drive_folder_id: string | null
          drive_folder_url: string | null
          sheet_logged_at: string | null
          fuel_type: string | null
          garage_name: string | null
          id: string
          installation_date: string
          installation_photos: Json | null
          installed_by: string
          invoice_data: string | null
          invoice_number: string
          kms_driven: number | null
          phone: string
          pin_code: string
          product_type: string
          registration_date: string
          seller_id: string | null
          seller_code_used: string | null
          state: string
          status: string | null
          updated_at: string
          vehicle_number: string | null
          vehicle_rc_data: string | null
          verification_uid: string
          warranty_type: string
        }
        Insert: {
          city: string
          created_at?: string
          customer_address: string
          customer_name: string
          email: string
          fuel_type?: string | null
          garage_name?: string | null
          id?: string
          installation_date: string
          installation_photos?: Json | null
          installed_by: string
          invoice_data?: string | null
          invoice_number: string
          kms_driven?: number | null
          phone: string
          pin_code: string
          product_type: string
          registration_date?: string
          seller_id?: string | null
          seller_code_used?: string | null
          state: string
          status?: string | null
          updated_at?: string
          vehicle_number?: string | null
          vehicle_rc_data?: string | null
          verification_uid: string
          warranty_type: string
        }
        Update: {
          city?: string
          created_at?: string
          customer_address?: string
          customer_name?: string
          email?: string
          fuel_type?: string | null
          garage_name?: string | null
          id?: string
          installation_date?: string
          installation_photos?: Json | null
          installed_by?: string
          invoice_data?: string | null
          invoice_number?: string
          kms_driven?: number | null
          phone?: string
          pin_code?: string
          product_type?: string
          registration_date?: string
          seller_id?: string | null
          seller_code_used?: string | null
          state?: string
          status?: string | null
          updated_at?: string
          vehicle_number?: string | null
          vehicle_rc_data?: string | null
          verification_uid?: string
          warranty_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "warranty_registrations_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          }
        ]
      }
      user_roles: {
        Row: {
          id: string
          user_id: string
          role: 'master' | 'admin' | 'telecaller' | 'field_executive'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: 'master' | 'admin' | 'telecaller' | 'field_executive'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: 'master' | 'admin' | 'telecaller' | 'field_executive'
          created_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          id: string
          created_at: string
          inquiry_type: 'installation' | 'franchise' | 'distribution'
          email: string | null
          territory: string | null
          occupation: string | null
          prior_experience: string | null
          investment_budget: string | null
          source: 'website' | 'sheet_import' | 'phone'
          full_name: string
          mobile: string
          city: string | null
          state: string | null
          install_target: string | null
          vehicle: string | null
          engine_capacity: string | null
          preferred_callback_time: string | null
          question: string | null
          status: 'new' | 'no_answer' | 'callback' | 'interested' | 'visit_scheduled' | 'installed' | 'not_interested' | 'invalid'
          interest_reason: string | null
          assigned_to: string | null
          next_followup_at: string | null
          followup_note: string | null
          visit_date: string | null
          last_called_at: string | null
          call_count: number
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          inquiry_type?: 'installation' | 'franchise' | 'distribution'
          email?: string | null
          territory?: string | null
          occupation?: string | null
          prior_experience?: string | null
          investment_budget?: string | null
          source?: 'website' | 'sheet_import' | 'phone'
          full_name: string
          mobile: string
          city?: string | null
          state?: string | null
          install_target?: string | null
          vehicle?: string | null
          engine_capacity?: string | null
          preferred_callback_time?: string | null
          question?: string | null
          status?: 'new' | 'no_answer' | 'callback' | 'interested' | 'visit_scheduled' | 'installed' | 'not_interested' | 'invalid'
          interest_reason?: string | null
          assigned_to?: string | null
          next_followup_at?: string | null
          followup_note?: string | null
          visit_date?: string | null
          last_called_at?: string | null
          call_count?: number
          updated_at?: string
        }
        Update: {
          id?: string
          created_at?: string
          inquiry_type?: 'installation' | 'franchise' | 'distribution'
          email?: string | null
          territory?: string | null
          occupation?: string | null
          prior_experience?: string | null
          investment_budget?: string | null
          source?: 'website' | 'sheet_import' | 'phone'
          full_name?: string
          mobile?: string
          city?: string | null
          state?: string | null
          install_target?: string | null
          vehicle?: string | null
          engine_capacity?: string | null
          preferred_callback_time?: string | null
          question?: string | null
          status?: 'new' | 'no_answer' | 'callback' | 'interested' | 'visit_scheduled' | 'installed' | 'not_interested' | 'invalid'
          interest_reason?: string | null
          assigned_to?: string | null
          next_followup_at?: string | null
          followup_note?: string | null
          visit_date?: string | null
          last_called_at?: string | null
          call_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      lead_calls: {
        Row: {
          id: string
          lead_id: string
          called_by: string | null
          called_by_email: string | null
          created_at: string
          outcome: 'answered' | 'not_answered' | 'busy' | 'switched_off' | 'wrong_number'
          summary: string | null
        }
        Insert: {
          id?: string
          lead_id: string
          called_by?: string | null
          called_by_email?: string | null
          created_at?: string
          outcome: 'answered' | 'not_answered' | 'busy' | 'switched_off' | 'wrong_number'
          summary?: string | null
        }
        Update: {
          id?: string
          lead_id?: string
          called_by?: string | null
          called_by_email?: string | null
          created_at?: string
          outcome?: 'answered' | 'not_answered' | 'busy' | 'switched_off' | 'wrong_number'
          summary?: string | null
        }
        Relationships: []
      }
      timesheet_entries: {
        Row: {
          id: string
          user_id: string
          user_email: string | null
          work_date: string
          start_time: string
          end_time: string
          description: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          user_email?: string | null
          work_date: string
          start_time: string
          end_time: string
          description: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          user_email?: string | null
          work_date?: string
          start_time?: string
          end_time?: string
          description?: string
          created_at?: string
        }
        Relationships: []
      }
      admin_whitelist: {
        Row: {
          email: string
          role: 'master' | 'admin' | 'telecaller' | 'field_executive'
          name: string | null
          territory: string | null
          created_at: string
          created_by: string | null
        }
        Insert: {
          email: string
          role: 'master' | 'admin' | 'telecaller' | 'field_executive'
          name?: string | null
          territory?: string | null
          created_at?: string
          created_by?: string | null
        }
        Update: {
          email?: string
          role?: 'master' | 'admin' | 'telecaller' | 'field_executive'
          name?: string | null
          territory?: string | null
          created_at?: string
          created_by?: string | null
        }
        Relationships: []
      }
      prospects: Tbl<ProspectRow, 'business_name'>
      field_visits: Tbl<FieldVisitRow, 'prospect_id' | 'lat' | 'lng'>
      partners: Tbl<PartnerRow, 'business_name'>
      products: Tbl<ProductRow, 'name'>
      partner_type_settings: Tbl<PartnerTypeSettingsRow, 'type'>
      partner_sales: Tbl<PartnerSaleRow, 'partner_id' | 'quantity'>
      purchase_orders: Tbl<PurchaseOrderRow, 'partner_id'>
      purchase_order_items: Tbl<PurchaseOrderItemRow, 'order_id' | 'product_id' | 'quantity'>
      purchase_order_events: Tbl<PurchaseOrderEventRow, 'order_id'>
      stock_movements: Tbl<StockMovementRow, 'partner_id' | 'product_id' | 'qty' | 'kind'>
    }
    Views: {
      partner_stock: {
        Row: { partner_id: string; product_id: string; qty: number }
        Relationships: []
      }
    }
    Functions: {
      my_partner: { Args: Record<PropertyKey, never>; Returns: Json }
      update_my_partner_profile: { Args: { profile: Json }; Returns: undefined }
      create_purchase_order: { Args: { items: Json; notes?: string | null; for_partner?: string | null }; Returns: Json }
      set_order_status: { Args: { order_id: string; new_status: string; note?: string | null }; Returns: undefined }
      moq_status: { Args: { month?: string }; Returns: { partner_id: string; moq: number | null; ordered: number; pending: number }[] }
      partner_warranties: { Args: { for_partner?: string | null }; Returns: Json }
      validate_seller_code: { Args: { code: string }; Returns: Json }
      list_field_executives: { Args: Record<PropertyKey, never>; Returns: { user_id: string; email: string; name: string | null; territory: string | null }[] }
      get_all_leads: {
        Args: Record<PropertyKey, never>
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
