export interface ChecklistSession {
  id: string;
  session_name: string;
  status: 'in_progress' | 'completed' | 'cancelled';
  started_at: string;
  completed_at?: string;
  created_by?: string;
  total_items: number;
  verified_items: number;
  items_with_discrepancies: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  id: string;
  session_id: string;
  inventory_item_id: number;
  location_id: string;
  location_name: string;
  system_quantity: number;
  physical_count?: number;
  discrepancy_amount: number;
  discrepancy_type: 'pending' | 'match' | 'minor' | 'major';
  is_verified: boolean;
  verified_at?: string;
  verified_by?: string;
  confirmation_notes?: string;
  discrepancy_reason?: string;
  requires_recount: boolean;
  photo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface DiscrepancyReason {
  id: string;
  reason: string;
  category: string;
  usage_count: number;
  last_used_at: string;
  created_at: string;
}

export interface ChecklistAnalytics {
  session_id: string;
  session_name: string;
  status: string;
  started_at: string;
  completed_at?: string;
  total_items_checked: number;
  verified_count: number;
  major_discrepancies: number;
  minor_discrepancies: number;
  perfect_matches: number;
  avg_discrepancy?: number;
  common_reasons?: string;
}

export interface CreateChecklistSessionData {
  session_name: string;
  created_by?: string;
  notes?: string;
}

export interface UpdateChecklistItemData {
  physical_count?: number;
  is_verified?: boolean;
  verified_by?: string;
  confirmation_notes?: string;
  discrepancy_reason?: string;
  requires_recount?: boolean;
  photo_url?: string;
  location_id?: string;
  location_name?: string;
}