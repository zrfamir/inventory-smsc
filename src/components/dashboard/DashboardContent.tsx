import { CompactStatsCards } from "./CompactStatsCards";
import { CompactControlPanel } from "./CompactControlPanel";
import { ImprovedInventoryTable } from "./ImprovedInventoryTable";
import { type InventoryItem } from "@/services/inventoryDataService";
import { inventoryDataService } from "@/services/inventoryDataService";

interface DashboardContentProps {
  inventoryData: InventoryItem[];
  filteredData: InventoryItem[];
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedLocation: string;
  onLocationChange: (value: string) => void;
  selectedSubLocation: string;
  onSubLocationChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  selectedBrand: string;
  onBrandChange: (value: string) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
  onClearFilters: () => void;
}

export const DashboardContent = ({
  inventoryData,
  filteredData,
  searchTerm,
  onSearchChange,
  selectedLocation,
  onLocationChange,
  selectedSubLocation,
  onSubLocationChange,
  selectedCategory,
  onCategoryChange,
  selectedBrand,
  onBrandChange,
  showFilters,
  onToggleFilters,
  onClearFilters
}: DashboardContentProps) => {
  // Get filter options
  const locations = inventoryDataService.getLocations();
  const categories = inventoryDataService.getCategories();
  const brands = inventoryDataService.getBrands();
  const availableSubLocations = selectedLocation === "all" ? [] : 
    locations.find(loc => loc.name === selectedLocation)?.subLocations || [];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Electronic":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "Mechanical":
        return "bg-green-500/10 text-green-400 border-green-500/20";
      case "Tool":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  const getLocationDisplayName = (location: string) => location || 'Unknown Location';

  return (
    <div className="flex-1 min-w-0">
      <div className="p-4 lg:p-6 space-y-6">
        {/* Enhanced Stats Cards - Better spacing and responsive */}
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Inventory Overview</h2>
          <p className="text-sm text-muted-foreground">Monitor your inventory status and performance</p>
        </div>
        
        <CompactStatsCards />
        
        {/* Search and Filter Section */}
        <div className="space-y-1">
          <h3 className="text-base font-medium text-foreground">Search & Filter</h3>
          <CompactControlPanel
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            selectedLocation={selectedLocation}
            onLocationChange={onLocationChange}
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
            selectedBrand={selectedBrand}
            onBrandChange={onBrandChange}
            locations={locations}
            categories={categories}
            brands={brands}
            totalItems={inventoryData.length}
            filteredItems={filteredData.length}
            onClearFilters={onClearFilters}
          />
        </div>

        {/* Inventory Table Section */}
        <div className="space-y-1">
          <h3 className="text-base font-medium text-foreground">Items Catalog</h3>
          <ImprovedInventoryTable
            data={filteredData}
            getCategoryColor={getCategoryColor}
            getLocationDisplayName={getLocationDisplayName}
          />
        </div>
      </div>
    </div>
  );
};