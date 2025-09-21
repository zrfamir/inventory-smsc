import { useState } from "react";
import { type InventoryItem } from "@/services/inventoryDataService";

interface UseInventoryFiltersOptions {
  data: InventoryItem[];
}

export const useInventoryFilters = ({ data }: UseInventoryFiltersOptions) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedSubLocation, setSelectedSubLocation] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location);
    setSelectedSubLocation("all");
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedLocation("all");
    setSelectedSubLocation("all");
    setSelectedCategory("all");
    setSelectedBrand("all");
  };

  const filteredData = data.filter(item => {
    const matchesSearch = searchTerm === "" || 
      (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.itemId && item.itemId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.partNumber && item.partNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesLocation = selectedLocation === "all" || item.location === selectedLocation;
    const matchesSubLocation = selectedSubLocation === "all" || 
      (selectedSubLocation !== "all" && item.subLocation === selectedSubLocation);
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesBrand = selectedBrand === "all" || item.brand === selectedBrand;
    
    const matches = matchesSearch && matchesLocation && matchesSubLocation && matchesCategory && matchesBrand;
    
    // Debug logging for multi-location items
    if (searchTerm && item.itemId && item.itemId.toLowerCase().includes(searchTerm.toLowerCase())) {
      console.log(`Filter check for ${item.itemId} at ${item.location}:`, {
        matchesSearch,
        matchesLocation,
        matchesSubLocation,
        matchesCategory,
        matchesBrand,
        finalMatch: matches,
        selectedLocation,
        selectedSubLocation
      });
    }
    
    return matches;
  });

  // Log filtering summary for debugging
  console.log('Inventory filtering summary:', {
    totalItems: data.length,
    filteredItems: filteredData.length,
    searchTerm,
    selectedLocation,
    selectedSubLocation,
    selectedCategory,
    selectedBrand,
    hasActiveFilters: searchTerm || selectedLocation !== "all" || selectedSubLocation !== "all" || 
      selectedCategory !== "all" || selectedBrand !== "all"
  });

  const hasActiveFilters = searchTerm || selectedLocation !== "all" || selectedSubLocation !== "all" || 
    selectedCategory !== "all" || selectedBrand !== "all";

  return {
    searchTerm,
    setSearchTerm,
    selectedLocation,
    setSelectedLocation,
    selectedSubLocation,
    setSelectedSubLocation,
    selectedCategory,
    setSelectedCategory,
    selectedBrand,
    setSelectedBrand,
    showFilters,
    setShowFilters,
    filteredData,
    hasActiveFilters,
    handleLocationChange,
    handleClearFilters
  };
};