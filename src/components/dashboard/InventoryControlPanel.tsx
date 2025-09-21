import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Filter, X } from "lucide-react";

interface InventoryControlPanelProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedLocation: string;
  onLocationChange: (location: string) => void;
  selectedSubLocation: string;
  onSubLocationChange: (subLocation: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedBrand: string;
  onBrandChange: (brand: string) => void;
  locations: Array<{ id: string; name: string; subLocations: string[] }>;
  categories: string[];
  brands: string[];
  totalItems: number;
  filteredItems: number;
  showFilters: boolean;
  onToggleFilters: () => void;
  onClearFilters: () => void;
}

export const InventoryControlPanel = ({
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
  locations,
  categories,
  brands,
  totalItems,
  filteredItems,
  showFilters,
  onToggleFilters,
  onClearFilters
}: InventoryControlPanelProps) => {
  
  
  const availableSubLocations = selectedLocation === "all" ? [] : 
    locations.find(loc => loc.name === selectedLocation)?.subLocations || [];

  const hasActiveFilters = searchTerm || selectedLocation !== "all" || selectedSubLocation !== "all" || 
    selectedCategory !== "all" || selectedBrand !== "all";

  const getActiveFiltersCount = () => {
    let count = 0;
    if (searchTerm) count++;
    if (selectedLocation !== "all") count++;
    if (selectedSubLocation !== "all") count++;
    if (selectedCategory !== "all") count++;
    if (selectedBrand !== "all") count++;
    return count;
  };

  return (
    <Card className="bg-card border-border">
      <CardContent className="p-6">
        {/* Top Row: Search, Quick Actions, Results Summary */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search items by name, part number, brand, or description..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 pr-4"
              />
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                  onClick={() => onSearchChange("")}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>

          {/* Filter Toggle */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleFilters}
              className={hasActiveFilters ? 'border-primary/50 bg-primary/5' : ''}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <Badge variant="secondary" className="ml-2 h-5 px-2">
                  {getActiveFiltersCount()}
                </Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <p className="text-sm font-medium">
              Showing <span className="text-primary">{filteredItems.toLocaleString()}</span> of <span className="text-muted-foreground">{totalItems.toLocaleString()}</span> items
            </p>
            {filteredItems !== totalItems && (
              <Badge variant="outline" className="text-xs">
                {(totalItems - filteredItems).toLocaleString()} filtered out
              </Badge>
            )}
          </div>
          
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={onClearFilters}>
              <X className="h-4 w-4 mr-2" />
              Clear All Filters
            </Button>
          )}
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div className="mt-6 space-y-4 animate-fade-in">
            <Separator />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Location Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Location</label>
                <Select value={selectedLocation} onValueChange={onLocationChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="All locations" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border shadow-lg z-50">
                    <SelectItem value="all">All Locations</SelectItem>
                    {locations.map((location) => (
                      <SelectItem key={location.id} value={location.name}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sub-location Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Sub-location</label>
                <Select 
                  value={selectedSubLocation} 
                  onValueChange={onSubLocationChange}
                  disabled={selectedLocation === "all" || availableSubLocations.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={
                      selectedLocation === "all" ? "Select location first" :
                      availableSubLocations.length === 0 ? "No sub-locations" :
                      "All sub-locations"
                    } />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border shadow-lg z-50">
                    <SelectItem value="all">All Sub-locations</SelectItem>
                    {availableSubLocations.map((subLocation) => (
                      <SelectItem key={subLocation} value={subLocation}>
                        {subLocation}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Category Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Category</label>
                <Select value={selectedCategory} onValueChange={onCategoryChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border shadow-lg z-50">
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Brand Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Brand</label>
                <Select value={selectedBrand} onValueChange={onBrandChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="All brands" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border shadow-lg z-50">
                    <SelectItem value="all">All Brands</SelectItem>
                    {brands.map((brand) => (
                      <SelectItem key={brand} value={brand}>
                        {brand}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="text-sm font-medium text-muted-foreground">Active filters:</span>
                {searchTerm && (
                  <Badge variant="secondary" className="gap-1">
                    Search: "{searchTerm}"
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-3 w-3 p-0 hover:bg-transparent"
                      onClick={() => onSearchChange("")}
                    >
                      <X className="h-2 w-2" />
                    </Button>
                  </Badge>
                )}
                {selectedLocation !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Location: {selectedLocation}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-3 w-3 p-0 hover:bg-transparent"
                      onClick={() => onLocationChange("all")}
                    >
                      <X className="h-2 w-2" />
                    </Button>
                  </Badge>
                )}
                {selectedSubLocation !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Sub-location: {selectedSubLocation}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-3 w-3 p-0 hover:bg-transparent"
                      onClick={() => onSubLocationChange("all")}
                    >
                      <X className="h-2 w-2" />
                    </Button>
                  </Badge>
                )}
                {selectedCategory !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Category: {selectedCategory}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-3 w-3 p-0 hover:bg-transparent"
                      onClick={() => onCategoryChange("all")}
                    >
                      <X className="h-2 w-2" />
                    </Button>
                  </Badge>
                )}
                {selectedBrand !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Brand: {selectedBrand}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-3 w-3 p-0 hover:bg-transparent"
                      onClick={() => onBrandChange("all")}
                    >
                      <X className="h-2 w-2" />
                    </Button>
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};