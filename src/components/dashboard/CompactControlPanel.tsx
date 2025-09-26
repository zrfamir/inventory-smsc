import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, X, ChevronDown } from "lucide-react";

interface CompactControlPanelProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedLocation: string;
  onLocationChange: (location: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedBrand: string;
  onBrandChange: (brand: string) => void;
  locations: Array<{ id: string; name: string; subLocations: string[] }>;
  categories: string[];
  brands: string[];
  totalItems: number;
  filteredItems: number;
  onClearFilters: () => void;
}

export const CompactControlPanel = ({
  searchTerm,
  onSearchChange,
  selectedLocation,
  onLocationChange,
  selectedCategory,
  onCategoryChange,
  selectedBrand,
  onBrandChange,
  locations,
  categories,
  brands,
  totalItems,
  filteredItems,
  onClearFilters
}: CompactControlPanelProps) => {
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters = searchTerm || selectedLocation !== "all" || 
    selectedCategory !== "all" || selectedBrand !== "all";

  const activeFiltersCount = [searchTerm, selectedLocation !== "all", 
    selectedCategory !== "all", selectedBrand !== "all"].filter(Boolean).length;

  return (
    <Card>
      <CardContent className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-8 h-8 text-xs"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="h-8 px-2 text-xs"
          >
            <Filter className="h-3.5 w-3.5 mr-1" />
            <ChevronDown className={`h-3 w-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            {hasActiveFilters && (
              <Badge variant="secondary" className="ml-1 h-4 px-1.5 text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{filteredItems.toLocaleString()} of {totalItems.toLocaleString()}</span>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters} className="h-6 px-2 text-xs">
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
          )}
        </div>

        {showFilters && (
          <div className="mt-3 pt-3 border-t border-border space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <Select value={selectedLocation} onValueChange={onLocationChange}>
                <SelectTrigger className="h-7 text-xs">
                  <SelectValue placeholder="Location" />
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

              <Select value={selectedCategory} onValueChange={onCategoryChange}>
                <SelectTrigger className="h-7 text-xs">
                  <SelectValue placeholder="Category" />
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

              <Select value={selectedBrand} onValueChange={onBrandChange}>
                <SelectTrigger className="h-7 text-xs">
                  <SelectValue placeholder="Brand" />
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
        )}
      </CardContent>
    </Card>
  );
};