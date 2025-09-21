const CATEGORIES_KEY = 'inventory_categories'

export class LocalCategoryService {
  async getAllCategories(): Promise<string[]> {
    try {
      const stored = localStorage.getItem(CATEGORIES_KEY)
      if (!stored) return []
      
      const categories: string[] = JSON.parse(stored)
      return categories.sort()
    } catch (error) {
      console.error('Error loading categories from localStorage:', error)
      return []
    }
  }

  async addCategory(name: string): Promise<void> {
    try {
      const categories = await this.getAllCategories()
      if (!categories.includes(name)) {
        categories.push(name)
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories))
      }
    } catch (error) {
      console.error('Error adding category to localStorage:', error)
      throw error
    }
  }

  async removeCategory(name: string): Promise<void> {
    try {
      const categories = await this.getAllCategories()
      const filteredCategories = categories.filter(cat => cat !== name)
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(filteredCategories))
    } catch (error) {
      console.error('Error removing category from localStorage:', error)
      throw error
    }
  }

  async ensureCategoriesExist(categories: string[]): Promise<void> {
    for (const category of categories) {
      if (category && category.trim()) {
        await this.addCategory(category.trim())
      }
    }
  }
}

export const localCategoryService = new LocalCategoryService()