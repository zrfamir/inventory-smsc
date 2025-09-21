import { 
  ItemTemplate, 
  ItemLocation, 
  MultiLocationItem, 
  CreateItemLocationData, 
  CreateItemTemplateData 
} from "@/types/multiLocationInventory";

const TEMPLATES_STORAGE_KEY = 'multi_location_item_templates'
const LOCATIONS_STORAGE_KEY = 'multi_location_item_locations'
const TEMPLATE_ID_COUNTER_KEY = 'template_id_counter'
const LOCATION_ID_COUNTER_KEY = 'location_id_counter'

class LocalMultiLocationInventoryService {
  private getNextTemplateId(): string {
    const currentId = parseInt(localStorage.getItem(TEMPLATE_ID_COUNTER_KEY) || '0', 10)
    const nextId = currentId + 1
    localStorage.setItem(TEMPLATE_ID_COUNTER_KEY, nextId.toString())
    return `template_${nextId}`
  }

  private getNextLocationId(): string {
    const currentId = parseInt(localStorage.getItem(LOCATION_ID_COUNTER_KEY) || '0', 10)
    const nextId = currentId + 1
    localStorage.setItem(LOCATION_ID_COUNTER_KEY, nextId.toString())
    return `location_${nextId}`
  }

  private getStoredTemplates(): ItemTemplate[] {
    try {
      const stored = localStorage.getItem(TEMPLATES_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading templates from localStorage:', error)
      return []
    }
  }

  private saveTemplates(templates: ItemTemplate[]): void {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates))
  }

  private getStoredLocations(): ItemLocation[] {
    try {
      const stored = localStorage.getItem(LOCATIONS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading locations from localStorage:', error)
      return []
    }
  }

  private saveLocations(locations: ItemLocation[]): void {
    localStorage.setItem(LOCATIONS_STORAGE_KEY, JSON.stringify(locations))
  }

  async getAllItemsWithLocations(): Promise<MultiLocationItem[]> {
    const templates = this.getStoredTemplates()
    const locations = this.getStoredLocations()

    return templates.map(template => {
      const templateLocations = locations.filter(loc => loc.itemTemplateId === template.id)
      const totalQuantity = templateLocations.reduce((sum, loc) => sum + loc.quantity, 0)

      return {
        template,
        locations: templateLocations,
        totalQuantity
      }
    }).sort((a, b) => a.template.name.localeCompare(b.template.name))
  }

  async getItemByItemId(itemId: string): Promise<MultiLocationItem | null> {
    const templates = this.getStoredTemplates()
    const locations = this.getStoredLocations()

    const template = templates.find(t => t.itemId === itemId)
    if (!template) return null

    const templateLocations = locations.filter(loc => loc.itemTemplateId === template.id)
    const totalQuantity = templateLocations.reduce((sum, loc) => sum + loc.quantity, 0)

    return {
      template,
      locations: templateLocations,
      totalQuantity
    }
  }

  async createItemTemplate(data: CreateItemTemplateData): Promise<ItemTemplate> {
    const templates = this.getStoredTemplates()
    
    // Check if itemId already exists
    if (templates.some(t => t.itemId === data.itemId)) {
      throw new Error(`Item ID "${data.itemId}" already exists`)
    }

    const now = new Date().toISOString()
    const newTemplate: ItemTemplate = {
      id: this.getNextTemplateId(),
      itemId: data.itemId,
      name: data.name,
      partNumber: data.partNumber,
      category: data.category,
      brand: data.brand,
      description: data.description,
      stockAlertEnabled: data.stockAlertEnabled ?? true,
      createdAt: now,
      updatedAt: now,
    }

    templates.push(newTemplate)
    this.saveTemplates(templates)
    return newTemplate
  }

  async updateItemTemplate(id: string, data: Partial<CreateItemTemplateData>): Promise<ItemTemplate> {
    const templates = this.getStoredTemplates()
    const index = templates.findIndex(t => t.id === id)
    
    if (index === -1) {
      throw new Error(`Template with ID ${id} not found`)
    }

    const updatedTemplate: ItemTemplate = {
      ...templates[index],
      ...Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== undefined)),
      updatedAt: new Date().toISOString(),
    }

    templates[index] = updatedTemplate
    this.saveTemplates(templates)
    return updatedTemplate
  }

  async createItemLocation(data: CreateItemLocationData): Promise<ItemLocation> {
    const locations = this.getStoredLocations()
    const now = new Date().toISOString()
    
    const newLocation: ItemLocation = {
      id: this.getNextLocationId(),
      itemTemplateId: data.itemTemplateId,
      location: data.location,
      subLocation: data.subLocation,
      quantity: data.quantity,
      lowStockThreshold: data.lowStockThreshold || 10,
      createdAt: now,
      updatedAt: now,
    }

    locations.push(newLocation)
    this.saveLocations(locations)
    return newLocation
  }

  async updateItemLocation(id: string, data: Partial<CreateItemLocationData>): Promise<ItemLocation> {
    const locations = this.getStoredLocations()
    const index = locations.findIndex(l => l.id === id)
    
    if (index === -1) {
      throw new Error(`Location with ID ${id} not found`)
    }

    const updatedLocation: ItemLocation = {
      ...locations[index],
      ...Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== undefined)),
      updatedAt: new Date().toISOString(),
    }

    locations[index] = updatedLocation
    this.saveLocations(locations)
    return updatedLocation
  }

  async deleteItemLocation(id: string): Promise<void> {
    const locations = this.getStoredLocations()
    const filteredLocations = locations.filter(l => l.id !== id)
    this.saveLocations(filteredLocations)
  }

  async deleteItemTemplate(id: string): Promise<void> {
    const templates = this.getStoredTemplates()
    const locations = this.getStoredLocations()
    
    // Remove template
    const filteredTemplates = templates.filter(t => t.id !== id)
    this.saveTemplates(filteredTemplates)
    
    // Remove associated locations
    const filteredLocations = locations.filter(l => l.itemTemplateId !== id)
    this.saveLocations(filteredLocations)
  }

  async updateLocationQuantity(locationId: string, newQuantity: number): Promise<void> {
    const locations = this.getStoredLocations()
    const index = locations.findIndex(l => l.id === locationId)
    
    if (index !== -1) {
      locations[index].quantity = newQuantity
      locations[index].updatedAt = new Date().toISOString()
      this.saveLocations(locations)
    }
  }
}

export const localMultiLocationInventoryService = new LocalMultiLocationInventoryService()