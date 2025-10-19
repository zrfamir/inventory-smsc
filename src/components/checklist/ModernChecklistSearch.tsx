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
    <div className="space-y-7 animate-fade-in">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-card/60 to-card/30 backdrop-blur-sm border border-border/40 rounded-xl p-5 text-center hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <div className="flex items-center justify-center mb-3">
            <div className="bg-gradient-to-br from-accent/20 to-accent/10 p-3 rounded-xl group-hover:shadow-md transition-all">
              <Package className="h-6 w-6 text-accent" />
            </div>
          </div>
          <div className="text-3xl font-black text-foreground group-hover:text-accent transition-colors">{statsOverview.total}</div>
          <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider mt-1">Total Items</div>
        </div>
        
        <div className="bg-gradient-to-br from-card/60 to-card/30 backdrop-blur-sm border border-border/40 rounded-xl p-5 text-center hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <div className="flex items-center justify-center mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/25 to-green-500/10 flex items-center justify-center group-hover:shadow-md transition-all">
              <div className="w-3 h-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50"></div>
            </div>
          </div>
          <div className="text-3xl font-black text-green-500 group-hover:scale-110 transition-transform">{statsOverview.verified}</div>
          <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider mt-1">Verified</div>
        </div>
        
        <div className="bg-gradient-to-br from-card/60 to-card/30 backdrop-blur-sm border border-border/40 rounded-xl p-5 text-center hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <div className="flex items-center justify-center mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/25 to-yellow-500/10 flex items-center justify-center group-hover:shadow-md transition-all">
              <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-lg shadow-yellow-500/50 animate-pulse"></div>
            </div>
          </div>
          <div className="text-3xl font-black text-yellow-500 group-hover:scale-110 transition-transform">{statsOverview.pending}</div>
          <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider mt-1">Pending</div>
        </div>
        
        <div className="bg-gradient-to-br from-card/60 to-card/30 backdrop-blur-sm border border-border/40 rounded-xl p-5 text-center hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <div className="flex items-center justify-center mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/25 to-red-500/10 flex items-center justify-center group-hover:shadow-md transition-all">
              <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50"></div>
            </div>
          </div>
          <div className="text-3xl font-black text-red-500 group-hover:scale-110 transition-transform">{statsOverview.discrepancies}</div>
          <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider mt-1">Discrepancies</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gradient-to-br from-card/40 to-card/20 backdrop-blur-sm border border-border/40 rounded-2xl p-7 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Search Input */}
          <div className="lg:col-span-5">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
              <Input
                placeholder="Search by item name, part number, location..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-12 bg-background/70 border-2 border-border/40 focus:bg-background focus:border-accent/60 transition-all rounded-xl h-12 text-base shadow-sm focus:shadow-md"
              />
            </div>
          </div>
          
          {/* Status Filter */}
          <div className="lg:col-span-2">
            <Select value={statusFilter} onValueChange={onStatusFilterChange}>
              <SelectTrigger className="bg-background/70 border-2 border-border/40 focus:border-accent/60 rounded-xl h-12 hover:border-accent/40 transition-all shadow-sm">
                <Filter className="h-5 w-5 mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/40 shadow-xl rounded-xl">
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
              <SelectTrigger className="bg-background/70 border-2 border-border/40 focus:border-accent/60 rounded-xl h-12 hover:border-accent/40 transition-all shadow-sm">
                <MapPin className="h-5 w-5 mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/40 shadow-xl rounded-xl">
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
              <SelectTrigger className="bg-background/70 border-2 border-border/40 focus:border-accent/60 disabled:opacity-50 rounded-xl h-12 hover:border-accent/40 transition-all shadow-sm">
                <MapPin className="h-5 w-5 mr-2 text-muted-foreground" />
                <SelectValue placeholder={
                  locationFilter === "all" 
                    ? "Select location first" 
                    : availableSubLocations.length === 0 
                    ? "No sub-locations" 
                    : "All Sub-locations"
                } />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/40 shadow-xl rounded-xl">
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
          <div className="flex flex-wrap gap-2.5 mt-5 pt-5 border-t border-border/30 animate-fade-in">
            {searchTerm && (
              <Badge variant="secondary" className="bg-gradient-to-r from-accent/15 to-accent/5 text-accent border-accent/30 font-semibold px-3 py-1.5 hover-scale">
                Search: {searchTerm}
              </Badge>
            )}
            {statusFilter !== "all" && (
              <Badge variant="secondary" className="bg-gradient-to-r from-accent/15 to-accent/5 text-accent border-accent/30 font-semibold px-3 py-1.5 hover-scale">
                Status: {statusFilter}
              </Badge>
            )}
            {locationFilter !== "all" && (
              <Badge variant="secondary" className="bg-gradient-to-r from-accent/15 to-accent/5 text-accent border-accent/30 font-semibold px-3 py-1.5 hover-scale">
                Location: {locationFilter}
              </Badge>
            )}
            {subLocationFilter !== "all" && (
              <Badge variant="secondary" className="bg-gradient-to-r from-accent/15 to-accent/5 text-accent border-accent/30 font-semibold px-3 py-1.5 hover-scale">
                Sub-location: {subLocationFilter}
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
};