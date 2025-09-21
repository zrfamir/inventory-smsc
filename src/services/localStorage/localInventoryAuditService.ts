export interface InventoryAdjustment {
  id?: string;
  inventory_item_id: number;
  item_name: string;
  old_quantity: number;
  new_quantity: number;
  adjustment_type: 'increase' | 'decrease' | 'correction';
  reason: string;
  notes?: string;
  session_id?: string;
  checklist_item_id?: string;
  adjusted_by: string;
  requires_approval: boolean;
  approval_status: 'pending' | 'approved' | 'rejected';
  approved_by?: string;
  approved_at?: string;
  created_at?: string;
}

interface InventoryLog {
  id: string;
  inventory_item_id: number;
  action: string;
  old_quantity: number;
  new_quantity: number;
  user_id?: string;
  session_id?: string;
  notes?: string;
  created_at: string;
}

const ADJUSTMENTS_STORAGE_KEY = 'inventory_adjustments'
const LOGS_STORAGE_KEY = 'inventory_logs'
const ADJUSTMENT_ID_COUNTER_KEY = 'adjustment_id_counter'
const LOG_ID_COUNTER_KEY = 'log_id_counter'

class LocalInventoryAuditService {
  private getNextAdjustmentId(): string {
    const currentId = parseInt(localStorage.getItem(ADJUSTMENT_ID_COUNTER_KEY) || '0', 10)
    const nextId = currentId + 1
    localStorage.setItem(ADJUSTMENT_ID_COUNTER_KEY, nextId.toString())
    return `adj_${nextId}`
  }

  private getNextLogId(): string {
    const currentId = parseInt(localStorage.getItem(LOG_ID_COUNTER_KEY) || '0', 10)
    const nextId = currentId + 1
    localStorage.setItem(LOG_ID_COUNTER_KEY, nextId.toString())
    return `log_${nextId}`
  }

  private getStoredAdjustments(): InventoryAdjustment[] {
    try {
      const stored = localStorage.getItem(ADJUSTMENTS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading adjustments from localStorage:', error)
      return []
    }
  }

  private saveAdjustments(adjustments: InventoryAdjustment[]): void {
    localStorage.setItem(ADJUSTMENTS_STORAGE_KEY, JSON.stringify(adjustments))
  }

  private getStoredLogs(): InventoryLog[] {
    try {
      const stored = localStorage.getItem(LOGS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading logs from localStorage:', error)
      return []
    }
  }

  private saveLogs(logs: InventoryLog[]): void {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs))
  }

  async createInventoryAdjustment(adjustment: Omit<InventoryAdjustment, 'id' | 'created_at'>): Promise<InventoryAdjustment> {
    const adjustments = this.getStoredAdjustments()
    const now = new Date().toISOString()
    
    const newAdjustment: InventoryAdjustment = {
      ...adjustment,
      id: this.getNextAdjustmentId(),
      created_at: now,
    }

    adjustments.push(newAdjustment)
    this.saveAdjustments(adjustments)
    
    // If adjustment doesn't require approval, apply it immediately
    if (!adjustment.requires_approval) {
      await this.applyInventoryAdjustment(newAdjustment)
    }
    
    return newAdjustment
  }

  async getPendingApprovals(): Promise<InventoryAdjustment[]> {
    const adjustments = this.getStoredAdjustments()
    return adjustments
      .filter(adj => adj.approval_status === 'pending' && adj.requires_approval)
      .sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime())
  }

  async approveAdjustment(adjustmentId: string, approvedBy: string): Promise<void> {
    const adjustments = this.getStoredAdjustments()
    const index = adjustments.findIndex(adj => adj.id === adjustmentId)
    
    if (index === -1) {
      throw new Error(`Adjustment with ID ${adjustmentId} not found`)
    }

    const now = new Date().toISOString()
    adjustments[index] = {
      ...adjustments[index],
      approval_status: 'approved',
      approved_by: approvedBy,
      approved_at: now
    }
    
    this.saveAdjustments(adjustments)

    // Apply the inventory adjustment
    await this.applyInventoryAdjustment(adjustments[index])
  }

  async rejectAdjustment(adjustmentId: string, approvedBy: string): Promise<void> {
    const adjustments = this.getStoredAdjustments()
    const index = adjustments.findIndex(adj => adj.id === adjustmentId)
    
    if (index === -1) {
      throw new Error(`Adjustment with ID ${adjustmentId} not found`)
    }

    const now = new Date().toISOString()
    adjustments[index] = {
      ...adjustments[index],
      approval_status: 'rejected',
      approved_by: approvedBy,
      approved_at: now
    }
    
    this.saveAdjustments(adjustments)
  }

  private async applyInventoryAdjustment(adjustment: InventoryAdjustment): Promise<void> {
    // We need to use inventoryDataService to update the actual inventory item
    const { inventoryDataService } = await import("@/services/inventoryDataService")
    
    await inventoryDataService.ensureInitialized()
    const items = inventoryDataService.getAllItems()
    const item = items.find(i => i.id === adjustment.inventory_item_id)
    
    if (item) {
      const updatedItem = {
        ...item,
        quantity: adjustment.new_quantity
      }
      await inventoryDataService.updateItem(updatedItem)
      
      // Log the adjustment
      await this.createInventoryLog({
        inventory_item_id: adjustment.inventory_item_id,
        action: `Adjustment: ${adjustment.adjustment_type}`,
        old_quantity: adjustment.old_quantity,
        new_quantity: adjustment.new_quantity,
        session_id: adjustment.session_id,
        notes: adjustment.notes
      })
    } else {
      throw new Error(`Inventory item with ID ${adjustment.inventory_item_id} not found`)
    }
  }

  async getAdjustmentHistory(inventoryItemId?: number, limit: number = 50): Promise<InventoryAdjustment[]> {
    let adjustments = this.getStoredAdjustments()
    
    if (inventoryItemId) {
      adjustments = adjustments.filter(adj => adj.inventory_item_id === inventoryItemId)
    }
    
    return adjustments
      .sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime())
      .slice(0, limit)
  }

  async createInventoryLog(data: {
    inventory_item_id: number;
    action: string;
    old_quantity: number;
    new_quantity: number;
    user_id?: string;
    session_id?: string;
    notes?: string;
  }): Promise<void> {
    const logs = this.getStoredLogs()
    const now = new Date().toISOString()
    
    const newLog: InventoryLog = {
      id: this.getNextLogId(),
      ...data,
      created_at: now
    }

    logs.push(newLog)
    this.saveLogs(logs)
  }

  async getInventoryLogs(inventoryItemId?: number, limit: number = 100): Promise<InventoryLog[]> {
    let logs = this.getStoredLogs()
    
    if (inventoryItemId) {
      logs = logs.filter(log => log.inventory_item_id === inventoryItemId)
    }
    
    return logs
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit)
  }

  async getAllLogs(): Promise<InventoryLog[]> {
    return this.getInventoryLogs()
  }

  // Helper method to get adjustment statistics
  async getAdjustmentStats(): Promise<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  }> {
    const adjustments = this.getStoredAdjustments()
    
    return {
      total: adjustments.length,
      pending: adjustments.filter(adj => adj.approval_status === 'pending').length,
      approved: adjustments.filter(adj => adj.approval_status === 'approved').length,
      rejected: adjustments.filter(adj => adj.approval_status === 'rejected').length,
    }
  }

  // Clear all audit data (for testing/reset purposes)
  async clearAllData(): Promise<void> {
    localStorage.removeItem(ADJUSTMENTS_STORAGE_KEY)
    localStorage.removeItem(LOGS_STORAGE_KEY)
    localStorage.removeItem(ADJUSTMENT_ID_COUNTER_KEY)
    localStorage.removeItem(LOG_ID_COUNTER_KEY)
  }
}

export const localInventoryAuditService = new LocalInventoryAuditService()