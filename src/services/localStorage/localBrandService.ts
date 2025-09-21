const BRANDS_KEY = 'inventory_brands'

export class LocalBrandService {
  async getAllBrands(): Promise<string[]> {
    try {
      const stored = localStorage.getItem(BRANDS_KEY)
      if (!stored) return []
      
      const brands: string[] = JSON.parse(stored)
      return brands.sort()
    } catch (error) {
      console.error('Error loading brands from localStorage:', error)
      return []
    }
  }

  async addBrand(name: string): Promise<void> {
    try {
      const brands = await this.getAllBrands()
      if (!brands.includes(name)) {
        brands.push(name)
        localStorage.setItem(BRANDS_KEY, JSON.stringify(brands))
      }
    } catch (error) {
      console.error('Error adding brand to localStorage:', error)
      throw error
    }
  }

  async removeBrand(name: string): Promise<void> {
    try {
      const brands = await this.getAllBrands()
      const filteredBrands = brands.filter(brand => brand !== name)
      localStorage.setItem(BRANDS_KEY, JSON.stringify(filteredBrands))
    } catch (error) {
      console.error('Error removing brand from localStorage:', error)
      throw error
    }
  }

  async checkBrandExists(name: string): Promise<boolean> {
    try {
      const brands = await this.getAllBrands()
      return brands.includes(name)
    } catch (error) {
      console.error('Error checking brand existence:', error)
      return false
    }
  }

  async ensureBrandsExist(brands: string[]): Promise<void> {
    for (const brand of brands) {
      if (brand && brand.trim()) {
        await this.addBrand(brand.trim())
      }
    }
  }
}

export const localBrandService = new LocalBrandService()