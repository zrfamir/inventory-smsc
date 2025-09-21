import { inventoryDataService } from '@/services/inventoryDataService'
import { sampleInventoryData, sampleCategories, sampleBrands } from './sampleData'

export async function loadSampleData(): Promise<void> {
  try {
    console.log('Loading sample data into localStorage...')
    
    // Add categories first
    for (const category of sampleCategories) {
      await inventoryDataService.addCategory(category)
    }
    
    // Add brands
    for (const brand of sampleBrands) {
      await inventoryDataService.addBrand(brand)
    }
    
    // Add inventory items
    for (const item of sampleInventoryData) {
      await inventoryDataService.addItem(item)
    }
    
    console.log('Sample data loaded successfully!')
  } catch (error) {
    console.error('Error loading sample data:', error)
    throw error
  }
}

export function hasSampleData(): boolean {
  const existingItems = inventoryDataService.getAllItems()
  return existingItems.length > 0
}