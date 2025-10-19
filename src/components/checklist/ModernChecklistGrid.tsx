import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { MapPin, ChevronDown, Package } from "lucide-react";
import { ChecklistItem } from "@/types/database-checklist";
import { ModernChecklistItem } from "./ModernChecklistItem";

interface ModernChecklistGridProps {
  items: ChecklistItem[];
  onPhysicalCountChange: (itemId: string, count: string) => void;
  onVerifyLocation: (itemId: string, notes?: string, discrepancyReason?: string) => void;
  onLocationEdit: (item: ChecklistItem) => void;
  onUnverify?: (itemId: string) => void;
  readonly?: boolean;
}

export const ModernChecklistGrid = ({
  items,
  onPhysicalCountChange,
  onVerifyLocation,
  onLocationEdit,
  onUnverify,
  readonly = false
}: ModernChecklistGridProps) => {
  const [expandedLocations, setExpandedLocations] = useState<Set<string>>(new Set());

  // Group items by location
  const groupedItems = useMemo(() => {
    const groups = items.reduce((acc, item) => {
      const location = item.location_name;
      if (!acc[location]) {
        acc[location] = [];
      }
      acc[location].push(item);
      return acc;
    }, {} as Record<string, ChecklistItem[]>);

    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [items]);

  const toggleLocation = (location: string) => {
    setExpandedLocations(prev => {
      const newSet = new Set(prev);
      if (newSet.has(location)) {
        newSet.delete(location);
      } else {
        newSet.add(location);
      }
      return newSet;
    });
  };

  // Auto-expand locations with items by default
  useMemo(() => {
    const locationsWithItems = groupedItems.map(([location]) => location);
    setExpandedLocations(new Set(locationsWithItems));
  }, [groupedItems]);

  if (items.length === 0) {
    return (
      <Card className="bg-gradient-to-br from-muted/20 to-muted/5 border-dashed border-2 border-border/60">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="bg-muted/20 p-4 rounded-full mb-4">
            <Package className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">No Items Found</h3>
          <p className="text-muted-foreground text-center max-w-sm">
            No checklist items match your current search criteria. Try adjusting your filters or search terms.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {groupedItems.map(([location, locationItems]) => {
        const verifiedCount = locationItems.filter(item => item.is_verified).length;
        const totalCount = locationItems.length;
        const isExpanded = expandedLocations.has(location);

        return (
          <Card key={location} className="bg-gradient-to-br from-card/50 to-card/20 backdrop-blur-sm border-border/40 overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 animate-fade-in">
            <Collapsible open={isExpanded} onOpenChange={() => toggleLocation(location)}>
              <CollapsibleTrigger asChild>
                <CardHeader className="hover:bg-accent/5 transition-all cursor-pointer pb-5 group/header">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="bg-gradient-to-br from-accent/25 to-accent/10 p-3 rounded-xl shadow-sm group-hover/header:shadow-md transition-all">
                        <MapPin className="h-6 w-6 text-accent" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-foreground group-hover/header:text-accent transition-colors">
                          {location}
                        </CardTitle>
                        <div className="flex items-center gap-3 mt-2">
                          <Badge variant="outline" className="bg-gradient-to-r from-muted/40 to-muted/20 border-border/40 text-foreground font-semibold">
                            {totalCount} items
                          </Badge>
                          <span className="text-sm text-muted-foreground font-medium">
                            <span className="text-accent font-bold">{verifiedCount}</span>/{totalCount} verified
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {/* Progress indicator */}
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-3 bg-muted/30 rounded-full overflow-hidden border border-border/30 shadow-inner">
                          <div 
                            className="h-full bg-gradient-to-r from-accent via-accent to-accent/80 transition-all duration-500 shadow-sm"
                            style={{ width: `${(verifiedCount / totalCount) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-accent min-w-[3rem]">
                          {Math.round((verifiedCount / totalCount) * 100)}%
                        </span>
                      </div>
                      
                      <ChevronDown 
                        className={`h-6 w-6 text-muted-foreground transition-all duration-300 group-hover/header:text-accent ${
                          isExpanded ? 'rotate-180' : ''
                        }`} 
                      />
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="animate-accordion-down">
                <CardContent className="pt-0 pb-6">
                  <div className="grid gap-5">
                     {locationItems.map((item) => (
                       <ModernChecklistItem
                         key={item.id}
                         item={item}
                         onPhysicalCountChange={onPhysicalCountChange}
                         onVerifyLocation={onVerifyLocation}
                         onLocationEdit={onLocationEdit}
                         onUnverify={onUnverify}
                         readonly={readonly}
                       />
                     ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        );
      })}
    </div>
  );
};