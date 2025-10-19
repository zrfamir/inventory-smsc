import { 
  ChecklistSession, 
  ChecklistItem, 
  DiscrepancyReason, 
  CreateChecklistSessionData, 
  UpdateChecklistItemData,
  ChecklistAnalytics 
} from "@/types/database-checklist";
import { inventoryDataService } from "@/services/inventoryDataService";

const SESSIONS_STORAGE_KEY = 'checklist_sessions'
const ITEMS_STORAGE_KEY = 'checklist_items'
const REASONS_STORAGE_KEY = 'discrepancy_reasons'
const ANALYTICS_STORAGE_KEY = 'checklist_analytics'
const SESSION_ID_COUNTER_KEY = 'checklist_session_id_counter'
const ITEM_ID_COUNTER_KEY = 'checklist_item_id_counter'
const REASON_ID_COUNTER_KEY = 'discrepancy_reason_id_counter'

class LocalChecklistService {
  private getNextSessionId(): string {
    const currentId = parseInt(localStorage.getItem(SESSION_ID_COUNTER_KEY) || '0', 10)
    const nextId = currentId + 1
    localStorage.setItem(SESSION_ID_COUNTER_KEY, nextId.toString())
    return `session_${nextId}`
  }

  private getNextItemId(): string {
    const currentId = parseInt(localStorage.getItem(ITEM_ID_COUNTER_KEY) || '0', 10)
    const nextId = currentId + 1
    localStorage.setItem(ITEM_ID_COUNTER_KEY, nextId.toString())
    return `item_${nextId}`
  }

  private getNextReasonId(): string {
    const currentId = parseInt(localStorage.getItem(REASON_ID_COUNTER_KEY) || '0', 10)
    const nextId = currentId + 1
    localStorage.setItem(REASON_ID_COUNTER_KEY, nextId.toString())
    return `reason_${nextId}`
  }

  private getStoredSessions(): ChecklistSession[] {
    try {
      const stored = localStorage.getItem(SESSIONS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading sessions from localStorage:', error)
      return []
    }
  }

  private saveSessions(sessions: ChecklistSession[]): void {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions))
  }

  private getStoredItems(): ChecklistItem[] {
    try {
      const stored = localStorage.getItem(ITEMS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading checklist items from localStorage:', error)
      return []
    }
  }

  private saveItems(items: ChecklistItem[]): void {
    localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items))
  }

  private getStoredReasons(): DiscrepancyReason[] {
    try {
      const stored = localStorage.getItem(REASONS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading discrepancy reasons from localStorage:', error)
      return []
    }
  }

  private saveReasons(reasons: DiscrepancyReason[]): void {
    localStorage.setItem(REASONS_STORAGE_KEY, JSON.stringify(reasons))
  }

  private getStoredAnalytics(): ChecklistAnalytics[] {
    try {
      const stored = localStorage.getItem(ANALYTICS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading analytics from localStorage:', error)
      return []
    }
  }

  private saveAnalytics(analytics: ChecklistAnalytics[]): void {
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(analytics))
  }

  // Session Management
  async createSession(data: CreateChecklistSessionData): Promise<ChecklistSession> {
    const sessions = this.getStoredSessions()
    const now = new Date().toISOString()
    
    const newSession: ChecklistSession = {
      id: this.getNextSessionId(),
      session_name: data.session_name,
      status: 'in_progress',
      started_at: now,
      created_by: data.created_by,
      total_items: 0,
      verified_items: 0,
      items_with_discrepancies: 0,
      notes: data.notes,
      created_at: now,
      updated_at: now,
    }

    sessions.push(newSession)
    this.saveSessions(sessions)
    return newSession
  }

  async getSession(sessionId: string): Promise<ChecklistSession | null> {
    const sessions = this.getStoredSessions()
    return sessions.find(s => s.id === sessionId) || null
  }

  async getAllSessions(): Promise<ChecklistSession[]> {
    const sessions = this.getStoredSessions()
    return sessions.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }

  async updateSession(sessionId: string, updates: Partial<ChecklistSession>): Promise<ChecklistSession> {
    const sessions = this.getStoredSessions()
    const index = sessions.findIndex(s => s.id === sessionId)
    
    if (index === -1) {
      throw new Error(`Session with ID ${sessionId} not found`)
    }

    const updatedSession: ChecklistSession = {
      ...sessions[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }

    sessions[index] = updatedSession
    this.saveSessions(sessions)
    return updatedSession
  }

  async completeSession(sessionId: string): Promise<ChecklistSession> {
    return this.updateSession(sessionId, {
      status: 'completed',
      completed_at: new Date().toISOString()
    });
  }

  async deleteSession(sessionId: string): Promise<void> {
    // First delete all checklist items for this session
    const items = this.getStoredItems()
    const filteredItems = items.filter(item => item.session_id !== sessionId)
    this.saveItems(filteredItems)

    // Then delete the session itself
    const sessions = this.getStoredSessions()
    const filteredSessions = sessions.filter(session => session.id !== sessionId)
    this.saveSessions(filteredSessions)

    // Remove analytics for this session
    const analytics = this.getStoredAnalytics()
    const filteredAnalytics = analytics.filter(a => a.session_id !== sessionId)
    this.saveAnalytics(filteredAnalytics)
  }

  // Checklist Items Management
  async initializeSessionItems(sessionId: string): Promise<ChecklistItem[]> {
    // Get all inventory items from inventoryDataService
    await inventoryDataService.ensureInitialized()
    const inventoryItems = inventoryDataService.getAllItems()

    const now = new Date().toISOString()
    const checklistItems: ChecklistItem[] = inventoryItems.map(item => ({
      id: this.getNextItemId(),
      session_id: sessionId,
      inventory_item_id: item.id,
      location_id: item.location,
      location_name: inventoryDataService.getLocationName(item.location),
      system_quantity: item.quantity,
      discrepancy_amount: 0,
      discrepancy_type: 'pending',
      is_verified: false,
      requires_recount: false,
      created_at: now,
      updated_at: now,
    }))

    // Save items
    const existingItems = this.getStoredItems()
    const allItems = [...existingItems, ...checklistItems]
    this.saveItems(allItems)

    // Update session totals
    await this.updateSession(sessionId, {
      total_items: checklistItems.length
    })

    return checklistItems
  }

  async getSessionItems(sessionId: string): Promise<ChecklistItem[]> {
    const items = this.getStoredItems()
    const sessionItems = items.filter(item => item.session_id === sessionId)
    
    // Enhance with inventory data (simulate the join)
    await inventoryDataService.ensureInitialized()
    const inventoryItems = inventoryDataService.getAllItems()
    
    return sessionItems.map(item => {
      const inventoryItem = inventoryItems.find(inv => inv.id === item.inventory_item_id)
      return {
        ...item,
        // Add inventory item data to match Supabase structure
        inventory_items: inventoryItem ? {
          name: inventoryItem.name,
          part_number: inventoryItem.partNumber || null,
          category: inventoryItem.category,
          description: inventoryItem.description || null,
          brand: inventoryItem.brand || null,
          sub_location: inventoryItem.subLocation || null,
        } : null
      }
    }).sort((a, b) => a.location_id.localeCompare(b.location_id))
  }

  async updateChecklistItem(itemId: string, updates: UpdateChecklistItemData): Promise<ChecklistItem> {
    const items = this.getStoredItems()
    const index = items.findIndex(item => item.id === itemId)
    
    if (index === -1) {
      throw new Error(`Checklist item with ID ${itemId} not found`)
    }

    const now = new Date().toISOString()
    
    // If verifying, set timestamp and mark as verified
    if (updates.is_verified && !updates.verified_by) {
      updates.verified_by = 'Current User' // Replace with actual user when auth is implemented
    }

    // Calculate discrepancy if physical_count is provided
    let discrepancyUpdates = {}
    if (updates.physical_count !== undefined) {
      const item = items[index]
      const discrepancyAmount = (updates.physical_count || 0) - item.system_quantity
      let discrepancyType: 'pending' | 'match' | 'minor' | 'major' = 'match'
      
      if (discrepancyAmount !== 0) {
        const absDiscrepancy = Math.abs(discrepancyAmount)
        if (absDiscrepancy <= 2) {
          discrepancyType = 'minor'
        } else {
          discrepancyType = 'major'
        }
      }
      
      discrepancyUpdates = {
        discrepancy_amount: discrepancyAmount,
        discrepancy_type: discrepancyType
      }
    }

    const updatedItem: ChecklistItem = {
      ...items[index],
      ...updates,
      ...discrepancyUpdates,
      verified_at: updates.is_verified ? now : items[index].verified_at,
      updated_at: now,
    }

    items[index] = updatedItem
    this.saveItems(items)

    // Update discrepancy reason usage if provided
    if (updates.discrepancy_reason) {
      await this.updateDiscrepancyReasonUsage(updates.discrepancy_reason)
    }

    // Update session statistics
    await this.updateSessionStatistics(updatedItem.session_id)

    return updatedItem
  }

  async updatePhysicalCount(itemId: string, physicalCount: number): Promise<ChecklistItem> {
    return this.updateChecklistItem(itemId, { physical_count: physicalCount });
  }

  async updateItemLocation(itemId: string, newLocation: string, newSubLocation?: string): Promise<ChecklistItem> {
    // First, get the checklist item to find the inventory item
    const items = this.getStoredItems()
    const checklistItem = items.find(item => item.id === itemId)
    
    if (!checklistItem) {
      throw new Error(`Checklist item with ID ${itemId} not found`)
    }

    // Update the inventory item's location and sub-location using inventoryDataService
    await inventoryDataService.ensureInitialized()
    const inventoryItems = inventoryDataService.getAllItems()
    const inventoryItem = inventoryItems.find(inv => inv.id === checklistItem.inventory_item_id)
    
    if (inventoryItem) {
      const updatedInventoryItem = {
        ...inventoryItem,
        location: newLocation,
        subLocation: newSubLocation || inventoryItem.subLocation
      }
      await inventoryDataService.updateItem(updatedInventoryItem)
    }

    // Update the checklist item's location
    return this.updateChecklistItem(itemId, { 
      location_id: newLocation,
      location_name: newLocation 
    });
  }

  async verifyItem(itemId: string, notes?: string, discrepancyReason?: string): Promise<ChecklistItem> {
    return this.updateChecklistItem(itemId, {
      is_verified: true,
      confirmation_notes: notes,
      discrepancy_reason: discrepancyReason
    });
  }

  async unverifyItem(itemId: string): Promise<ChecklistItem> {
    return this.updateChecklistItem(itemId, {
      is_verified: false,
      verified_by: null,
      confirmation_notes: null,
      discrepancy_reason: null
    });
  }

  async addItemToSession(
    sessionId: string, 
    inventoryItemId: number, 
    physicalCount: number,
    locationName: string,
    subLocation?: string
  ): Promise<ChecklistItem> {
    const now = new Date().toISOString();
    
    // Get inventory item to determine system quantity
    await inventoryDataService.ensureInitialized();
    const inventoryItems = inventoryDataService.getAllItems();
    const inventoryItem = inventoryItems.find(item => item.id === inventoryItemId);
    
    if (!inventoryItem) {
      throw new Error(`Inventory item with ID ${inventoryItemId} not found`);
    }

    // Calculate discrepancy
    const discrepancyAmount = physicalCount - inventoryItem.quantity;
    let discrepancyType: 'pending' | 'match' | 'minor' | 'major' = 'match';
    
    if (discrepancyAmount !== 0) {
      const absDiscrepancy = Math.abs(discrepancyAmount);
      if (absDiscrepancy <= 2) {
        discrepancyType = 'minor';
      } else {
        discrepancyType = 'major';
      }
    }

    // Create checklist item
    const newChecklistItem: ChecklistItem = {
      id: this.getNextItemId(),
      session_id: sessionId,
      inventory_item_id: inventoryItemId,
      location_id: inventoryItem.location,
      location_name: locationName,
      system_quantity: inventoryItem.quantity,
      physical_count: physicalCount,
      discrepancy_amount: discrepancyAmount,
      discrepancy_type: discrepancyType,
      is_verified: true, // Auto-verify since it was just counted
      verified_at: now,
      verified_by: 'Current User',
      requires_recount: false,
      created_at: now,
      updated_at: now,
    };

    // Save to storage
    const existingItems = this.getStoredItems();
    const allItems = [...existingItems, newChecklistItem];
    this.saveItems(allItems);

    // Update session statistics
    await this.updateSessionStatistics(sessionId);

    return newChecklistItem;
  }

  // Smart Features - Discrepancy Reasons
  async getDiscrepancyReasons(searchTerm: string = ''): Promise<DiscrepancyReason[]> {
    const reasons = this.getStoredReasons()
    
    let filteredReasons = reasons
    if (searchTerm) {
      filteredReasons = reasons.filter(reason => 
        reason.reason.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    return filteredReasons
      .sort((a, b) => b.usage_count - a.usage_count)
      .slice(0, 10)
  }

  async addDiscrepancyReason(reason: string, category: string = 'general'): Promise<DiscrepancyReason> {
    const reasons = this.getStoredReasons()
    const now = new Date().toISOString()
    
    // Check if reason already exists
    const existing = reasons.find(r => r.reason.toLowerCase() === reason.toLowerCase())
    if (existing) {
      return existing
    }
    
    const newReason: DiscrepancyReason = {
      id: this.getNextReasonId(),
      reason,
      category,
      usage_count: 0,
      last_used_at: now,
      created_at: now,
    }

    reasons.push(newReason)
    this.saveReasons(reasons)
    return newReason
  }

  private async updateDiscrepancyReasonUsage(reason: string): Promise<void> {
    const reasons = this.getStoredReasons()
    const index = reasons.findIndex(r => r.reason === reason)
    
    if (index !== -1) {
      reasons[index] = {
        ...reasons[index],
        usage_count: reasons[index].usage_count + 1,
        last_used_at: new Date().toISOString()
      }
      this.saveReasons(reasons)
    }
  }

  // Analytics
  async getSessionAnalytics(sessionId: string): Promise<ChecklistAnalytics | null> {
    const analytics = this.getStoredAnalytics()
    return analytics.find(a => a.session_id === sessionId) || null
  }

  async getAllAnalytics(): Promise<ChecklistAnalytics[]> {
    const analytics = this.getStoredAnalytics()
    return analytics.sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime())
  }

  // Private helper methods
  private async updateSessionStatistics(sessionId: string): Promise<void> {
    const items = await this.getSessionItems(sessionId)
    
    const verifiedItems = items.filter(item => item.is_verified).length
    const itemsWithDiscrepancies = items.filter(item => 
      item.discrepancy_type === 'minor' || item.discrepancy_type === 'major'
    ).length

    await this.updateSession(sessionId, {
      verified_items: verifiedItems,
      items_with_discrepancies: itemsWithDiscrepancies
    })

    // Update or create analytics
    await this.updateAnalytics(sessionId, items)
  }

  private async updateAnalytics(sessionId: string, items: ChecklistItem[]): Promise<void> {
    const session = await this.getSession(sessionId)
    if (!session) return

    const analytics = this.getStoredAnalytics()
    const existingIndex = analytics.findIndex(a => a.session_id === sessionId)
    
    const verifiedCount = items.filter(item => item.is_verified).length
    const majorDiscrepancies = items.filter(item => item.discrepancy_type === 'major').length
    const minorDiscrepancies = items.filter(item => item.discrepancy_type === 'minor').length
    const perfectMatches = items.filter(item => item.discrepancy_type === 'match').length
    
    const totalDiscrepancy = items.reduce((sum, item) => sum + Math.abs(item.discrepancy_amount), 0)
    const avgDiscrepancy = items.length > 0 ? totalDiscrepancy / items.length : 0
    
    const reasons = items
      .filter(item => item.discrepancy_reason)
      .map(item => item.discrepancy_reason!)
    const commonReasons = [...new Set(reasons)].slice(0, 3).join(', ')

    const analyticsData: ChecklistAnalytics = {
      session_id: sessionId,
      session_name: session.session_name,
      status: session.status,
      started_at: session.started_at,
      completed_at: session.completed_at,
      total_items_checked: items.length,
      verified_count: verifiedCount,
      major_discrepancies: majorDiscrepancies,
      minor_discrepancies: minorDiscrepancies,
      perfect_matches: perfectMatches,
      avg_discrepancy: avgDiscrepancy,
      common_reasons: commonReasons || undefined,
    }

    if (existingIndex !== -1) {
      analytics[existingIndex] = analyticsData
    } else {
      analytics.push(analyticsData)
    }
    
    this.saveAnalytics(analytics)
  }

  // Import methods for data restoration
  async importSession(sessionData: {
    id: string;
    session_name: string;
    status: 'in_progress' | 'completed' | 'cancelled';
    started_at: string;
    completed_at?: string;
    total_items: number;
    verified_items: number;
    items_with_discrepancies: number;
    notes?: string;
  }): Promise<ChecklistSession> {
    const sessions = this.getStoredSessions();
    const now = new Date().toISOString();
    
    // Check if session already exists
    const existingIndex = sessions.findIndex(s => s.id === sessionData.id);
    
    const session: ChecklistSession = {
      ...sessionData,
      created_by: 'Imported',
      created_at: sessionData.started_at,
      updated_at: now,
    };
    
    if (existingIndex !== -1) {
      sessions[existingIndex] = session;
    } else {
      sessions.push(session);
    }
    
    this.saveSessions(sessions);
    return session;
  }

  async importChecklistItem(itemData: {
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
  }): Promise<ChecklistItem> {
    const items = this.getStoredItems();
    const now = new Date().toISOString();
    
    // Check if item already exists
    const existingIndex = items.findIndex(i => i.id === itemData.id);
    
    const item: ChecklistItem = {
      ...itemData,
      photo_url: undefined,
      created_at: itemData.verified_at || now,
      updated_at: now,
    };
    
    if (existingIndex !== -1) {
      items[existingIndex] = item;
    } else {
      items.push(item);
    }
    
    this.saveItems(items);
    return item;
  }

  // Real-time subscriptions (simplified for local storage)
  subscribeToSession(sessionId: string, callback: (payload: any) => void) {
    // For local storage, we can simulate this with a simple event system
    // This is a simplified implementation - in a real app you'd want a proper event system
    const eventName = `checklist_session_${sessionId}`
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === ITEMS_STORAGE_KEY) {
        callback({ eventType: 'UPDATE', table: 'checklist_items' })
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    
    return {
      unsubscribe: () => {
        window.removeEventListener('storage', handleStorageChange)
      }
    }
  }

  subscribeToSessionUpdates(sessionId: string, callback: (payload: any) => void) {
    const eventName = `session_updates_${sessionId}`
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === SESSIONS_STORAGE_KEY) {
        callback({ eventType: 'UPDATE', table: 'checklist_sessions' })
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    
    return {
      unsubscribe: () => {
        window.removeEventListener('storage', handleStorageChange)
      }
    }
  }
  
  // Apply audit changes to inventory
  async applyAuditChanges(sessionId: string, appliedBy: string = 'Current User'): Promise<{
    appliedCount: number;
    skippedCount: number;
    errors: string[];
  }> {
    const { inventoryDataService } = await import("@/services/inventoryDataService");
    const { localInventoryAuditService } = await import("@/services/localStorage/localInventoryAuditService");
    
    await inventoryDataService.ensureInitialized();
    
    const items = await this.getSessionItems(sessionId);
    const session = await this.getSession(sessionId);
    
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }
    
    let appliedCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];
    
    // Process each verified item with discrepancies
    for (const item of items) {
      // Only apply changes for verified items with physical counts
      if (!item.is_verified || item.physical_count === undefined || item.physical_count === null) {
        skippedCount++;
        continue;
      }
      
      // Skip items with no discrepancy
      if (item.discrepancy_amount === 0) {
        skippedCount++;
        continue;
      }
      
      try {
        const inventoryItems = inventoryDataService.getAllItems();
        const inventoryItem = inventoryItems.find(inv => inv.id === item.inventory_item_id);
        
        if (!inventoryItem) {
          errors.push(`Inventory item ${item.inventory_item_id} not found`);
          continue;
        }
        
        // Determine adjustment type
        let adjustmentType: 'increase' | 'decrease' | 'correction' = 'correction';
        if (item.discrepancy_amount > 0) {
          adjustmentType = 'increase';
        } else if (item.discrepancy_amount < 0) {
          adjustmentType = 'decrease';
        }
        
        // Create inventory adjustment record
        await localInventoryAuditService.createInventoryAdjustment({
          inventory_item_id: item.inventory_item_id,
          item_name: inventoryItem.name,
          old_quantity: item.system_quantity,
          new_quantity: item.physical_count,
          adjustment_type: adjustmentType,
          reason: `Audit adjustment from session: ${session.session_name}`,
          notes: item.discrepancy_reason 
            ? `Discrepancy reason: ${item.discrepancy_reason}${item.confirmation_notes ? `. Notes: ${item.confirmation_notes}` : ''}`
            : item.confirmation_notes || undefined,
          session_id: sessionId,
          checklist_item_id: item.id,
          adjusted_by: item.verified_by || appliedBy,
          requires_approval: false, // Auto-approve since it's from verified audit
          approval_status: 'approved',
          approved_by: appliedBy,
          approved_at: new Date().toISOString()
        });
        
        appliedCount++;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        errors.push(`Failed to apply change for item ${item.inventory_item_id}: ${errorMessage}`);
      }
    }
    
    // Update session with application metadata
    await this.updateSession(sessionId, {
      notes: `${session.notes || ''}\n\nChanges applied on ${new Date().toISOString()} by ${appliedBy}. Applied: ${appliedCount}, Skipped: ${skippedCount}`.trim()
    });
    
    return {
      appliedCount,
      skippedCount,
      errors
    };
  }
}

export const localChecklistService = new LocalChecklistService()
