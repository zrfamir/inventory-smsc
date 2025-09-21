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
          <Card key={location} className="bg-card/30 backdrop-blur-sm border-border/60 overflow-hidden">
            <Collapsible open={isExpanded} onOpenChange={() => toggleLocation(location)}>
              <CollapsibleTrigger asChild>
                <CardHeader className="hover:bg-muted/20 transition-colors cursor-pointer pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-accent/10 p-2 rounded-lg">
                        <MapPin className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-semibold text-foreground">
                          {location}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="bg-muted/30 border-border/60 text-muted-foreground">
                            {totalCount} items
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {verifiedCount}/{totalCount} verified
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {/* Progress indicator */}
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-muted/40 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-accent to-accent/80 transition-all duration-300"
                            style={{ width: `${(verifiedCount / totalCount) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground min-w-[2rem]">
                          {Math.round((verifiedCount / totalCount) * 100)}%
                        </span>
                      </div>
                      
                      <ChevronDown 
                        className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`} 
                      />
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              
              <CollapsibleContent>
                <CardContent className="pt-0">
                  <div className="grid gap-4">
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