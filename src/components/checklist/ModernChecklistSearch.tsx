import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, MapPin, Package } from "lucide-react";

interface ModernChecklistSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  locationFilter: string;
  onLocationFilterChange: (value: string) => void;
  subLocationFilter: string;
  onSubLocationFilterChange: (value: string) => void;
  locations: Array<{ name: string; subLocations: string[] }>;
  statsOverview: {
    total: number;
    verified: number;
    pending: number;
    discrepancies: number;
  };
}

export const ModernChecklistSearch = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  locationFilter,
  onLocationFilterChange,
  subLocationFilter,
  onSubLocationFilterChange,
  locations,
  statsOverview
}: ModernChecklistSearchProps) => {
  // Get available sub-locations based on selected location
  const availableSubLocations = locationFilter === "all" 
    ? []
    : locations.find(loc => loc.name === locationFilter)?.subLocations || [];

  // Handle location change and reset sub-location
  const handleLocationChange = (value: string) => {
    onLocationFilterChange(value);
    if (value === "all") {
      onSubLocationFilterChange("all");
    } else {
      // Reset sub-location when location changes
      onSubLocationFilterChange("all");
    }
  };
  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card/50 backdrop-blur-sm border border-border/60 rounded-lg p-4 text-center hover:bg-card/70 transition-colors">
          <div className="flex items-center justify-center mb-2">
            <Package className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold text-foreground">{statsOverview.total}</div>
          <div className="text-xs text-muted-foreground font-medium">Total Items</div>
        </div>
        
        <div className="bg-card/50 backdrop-blur-sm border border-border/60 rounded-lg p-4 text-center hover:bg-card/70 transition-colors">
          <div className="flex items-center justify-center mb-2">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
            </div>
          </div>
          <div className="text-2xl font-bold text-green-400">{statsOverview.verified}</div>
          <div className="text-xs text-muted-foreground font-medium">Verified</div>
        </div>
        
        <div className="bg-card/50 backdrop-blur-sm border border-border/60 rounded-lg p-4 text-center hover:bg-card/70 transition-colors">
          <div className="flex items-center justify-center mb-2">
            <div className="w-5 h-5 rounded-full bg-yellow-500/20 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            </div>
          </div>
          <div className="text-2xl font-bold text-yellow-400">{statsOverview.pending}</div>
          <div className="text-xs text-muted-foreground font-medium">Pending</div>
        </div>
        
        <div className="bg-card/50 backdrop-blur-sm border border-border/60 rounded-lg p-4 text-center hover:bg-card/70 transition-colors">
          <div className="flex items-center justify-center mb-2">
            <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
            </div>
          </div>
          <div className="text-2xl font-bold text-red-400">{statsOverview.discrepancies}</div>
          <div className="text-xs text-muted-foreground font-medium">Discrepancies</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-card/30 backdrop-blur-sm border border-border/60 rounded-xl p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Search Input */}
          <div className="lg:col-span-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by item name, part number, location..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 bg-background/60 border-border/60 focus:bg-background focus:border-accent/60 transition-all"
              />
            </div>
          </div>
          
          {/* Status Filter */}
          <div className="lg:col-span-2">
            <Select value={statusFilter} onValueChange={onStatusFilterChange}>
              <SelectTrigger className="bg-background/60 border-border/60 focus:border-accent/60">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/60">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="verified">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    Verified
                  </div>
                </SelectItem>
                <SelectItem value="pending">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                    Pending
                  </div>
                </SelectItem>
                <SelectItem value="discrepancy">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    Discrepancies
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Location Filter */}
          <div className="lg:col-span-2">
            <Select value={locationFilter} onValueChange={handleLocationChange}>
              <SelectTrigger className="bg-background/60 border-border/60 focus:border-accent/60">
                <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/60">
                <SelectItem value="all">All Locations</SelectItem>
                {locations.map(location => (
                  <SelectItem key={location.name} value={location.name}>{location.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Sub-Location Filter */}
          <div className="lg:col-span-3">
            <Select 
              value={subLocationFilter} 
              onValueChange={onSubLocationFilterChange}
              disabled={locationFilter === "all" || availableSubLocations.length === 0}
            >
              <SelectTrigger className="bg-background/60 border-border/60 focus:border-accent/60 disabled:opacity-50">
                <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder={
                  locationFilter === "all" 
                    ? "Select location first" 
                    : availableSubLocations.length === 0 
                    ? "No sub-locations" 
                    : "All Sub-locations"
                } />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/60">
                <SelectItem value="all">All Sub-locations</SelectItem>
                {availableSubLocations.map(subLocation => (
                  <SelectItem key={subLocation} value={subLocation}>{subLocation}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Active Filters */}
        {(statusFilter !== "all" || locationFilter !== "all" || subLocationFilter !== "all" || searchTerm) && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border/30">
            {searchTerm && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/30">
                Search: {searchTerm}
              </Badge>
            )}
            {statusFilter !== "all" && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/30">
                Status: {statusFilter}
              </Badge>
            )}
            {locationFilter !== "all" && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/30">
                Location: {locationFilter}
              </Badge>
            )}
            {subLocationFilter !== "all" && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/30">
                Sub-location: {subLocationFilter}
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
};