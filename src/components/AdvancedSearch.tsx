
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Search, Filter, Loader2 } from "lucide-react";
import { inventoryDataService, type Location } from "@/services/inventoryDataService";

interface AdvancedSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedLocation: string;
  setSelectedLocation: (location: string) => void;
  selectedSubLocation: string;
  setSelectedSubLocation: (subLocation: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  minQuantity: string;
  setMinQuantity: (quantity: string) => void;
  maxQuantity: string;
  setMaxQuantity: (quantity: string) => void;
  onClearFilters: () => void;
}

export const AdvancedSearch = ({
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
  minQuantity,
  setMinQuantity,
  maxQuantity,
  setMaxQuantity,
  onClearFilters
}: AdvancedSearchProps) => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(true);

  // Get sub-locations for the selected location
  const getSubLocationsForLocation = (locationName: string) => {
    const location = locations.find(loc => loc.name === locationName);
    return location ? location.subLocations : [];
  };

  const availableSubLocations = selectedLocation === "all" ? [] : getSubLocationsForLocation(selectedLocation);

  // Load filter options and subscribe to changes
  useEffect(() => {
    const loadFilterData = async () => {
      try {
        setIsLoadingFilters(true);
        
        // Ensure data service is initialized
        await inventoryDataService.ensureInitialized();
        
        // Get initial data
        setLocations(inventoryDataService.getLocations());
        setCategories(inventoryDataService.getCategories());
        setBrands(inventoryDataService.getBrands());
        
        // Subscribe to changes
        const unsubscribeLocations = inventoryDataService.subscribeToLocations(setLocations);
        const unsubscribeCategories = inventoryDataService.subscribeToCategories(setCategories);
        const unsubscribeBrands = inventoryDataService.subscribeToBrands(setBrands);
        
        return () => {
          unsubscribeLocations();
          unsubscribeCategories();
          unsubscribeBrands();
        };
      } catch (error) {
        console.error('Error loading filter data:', error);
      } finally {
        setIsLoadingFilters(false);
      }
    };

    const cleanup = loadFilterData();
    return () => {
      cleanup.then(cleanupFn => cleanupFn && cleanupFn());
    };
  }, []);

  const activeFiltersCount = [
    selectedLocation !== "all",
    selectedSubLocation !== "all",
    selectedCategory !== "all",
    selectedBrand !== "all",
    minQuantity !== "",
    maxQuantity !== ""
  ].filter(Boolean).length;

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Advanced Search & Filters
          {activeFiltersCount > 0 && (
            <Badge variant="secondary">{activeFiltersCount} active</Badge>
          )}
        </CardTitle>
        <CardDescription>Find specific items with detailed filters</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Term */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Items</Label>
          <Input
            id="search"
            placeholder="Search by name, part number, brand, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-background border-border"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Location Filter */}
          <div className="space-y-2">
            <Label>Location</Label>
            <Select value={selectedLocation} onValueChange={setSelectedLocation} disabled={isLoadingFilters}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder={isLoadingFilters ? "Loading..." : "Select location"} />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border shadow-lg z-50">
                <SelectItem value="all" className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
                  All Locations
                </SelectItem>
                {isLoadingFilters ? (
                  <SelectItem value="loading" disabled className="text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Loading locations...
                    </div>
                  </SelectItem>
                ) : locations.length === 0 ? (
                  <SelectItem value="empty" disabled className="text-muted-foreground">
                    No locations available
                  </SelectItem>
                ) : (
                  locations.map((location) => (
                    <SelectItem 
                      key={location.id} 
                      value={location.name}
                      className="text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      {location.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Sub-location Filter */}
          <div className="space-y-2">
            <Label>Sub-location</Label>
            <Select 
              value={selectedSubLocation} 
              onValueChange={setSelectedSubLocation} 
              disabled={isLoadingFilters || selectedLocation === "all" || availableSubLocations.length === 0}
            >
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder={
                  selectedLocation === "all" ? "Select location first" :
                  availableSubLocations.length === 0 ? "No sub-locations" :
                  "Select sub-location"
                } />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border shadow-lg z-50">
                <SelectItem value="all" className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
                  All Sub-locations
                </SelectItem>
                {availableSubLocations.map((subLocation) => (
                  <SelectItem 
                    key={subLocation} 
                    value={subLocation}
                    className="text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                  >
                    {subLocation}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={isLoadingFilters}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder={isLoadingFilters ? "Loading..." : "Select category"} />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border shadow-lg z-50">
                <SelectItem value="all" className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
                  All Categories
                </SelectItem>
                {isLoadingFilters ? (
                  <SelectItem value="loading" disabled className="text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Loading categories...
                    </div>
                  </SelectItem>
                ) : categories.length === 0 ? (
                  <SelectItem value="empty" disabled className="text-muted-foreground">
                    No categories available
                  </SelectItem>
                ) : (
                  categories.map((category) => (
                    <SelectItem 
                      key={category} 
                      value={category}
                      className="text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      {category}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Brand Filter */}
          <div className="space-y-2">
            <Label>Brand</Label>
            <Select value={selectedBrand} onValueChange={setSelectedBrand} disabled={isLoadingFilters}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder={isLoadingFilters ? "Loading..." : "Select brand"} />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border shadow-lg z-50">
                <SelectItem value="all" className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
                  All Brands
                </SelectItem>
                {isLoadingFilters ? (
                  <SelectItem value="loading" disabled className="text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Loading brands...
                    </div>
                  </SelectItem>
                ) : brands.length === 0 ? (
                  <SelectItem value="empty" disabled className="text-muted-foreground">
                    No brands available
                  </SelectItem>
                ) : (
                  brands.map((brand) => (
                    <SelectItem 
                      key={brand} 
                      value={brand}
                      className="text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      {brand}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Quantity Range */}
          <div className="space-y-2">
            <Label>Min Quantity</Label>
            <Input
              type="number"
              placeholder="0"
              value={minQuantity}
              onChange={(e) => setMinQuantity(e.target.value)}
              className="bg-background border-border"
              min="0"
            />
          </div>
          <div className="space-y-2">
            <Label>Max Quantity</Label>
            <Input
              type="number"
              placeholder="No limit"
              value={maxQuantity}
              onChange={(e) => setMaxQuantity(e.target.value)}
              className="bg-background border-border"
              min="0"
            />
          </div>
        </div>

        {/* Clear Filters */}
        {activeFiltersCount > 0 && (
          <div className="flex justify-end">
            <Button variant="outline" onClick={onClearFilters} className="gap-2">
              <X className="h-4 w-4" />
              Clear All Filters ({activeFiltersCount})
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
