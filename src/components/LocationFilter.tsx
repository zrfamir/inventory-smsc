
import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { inventoryDataService, type Location } from "@/services/inventoryDataService";

interface LocationFilterProps {
  value: string;
  onChange: (value: string) => void;
}

export const LocationFilter = ({ value, onChange }: LocationFilterProps) => {
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    setLocations(inventoryDataService.getLocations());

    const unsubscribe = inventoryDataService.subscribeToLocations(setLocations);
    return unsubscribe;
  }, []);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full sm:w-[200px] bg-background border-border">
        <SelectValue placeholder="Select location" />
      </SelectTrigger>
      <SelectContent className="bg-popover border-border">
        <SelectItem 
          value="all"
          className="text-popover-foreground hover:bg-accent hover:text-accent-foreground"
        >
          All Locations
        </SelectItem>
        {locations.map((location) => (
          <SelectItem 
            key={location.id} 
            value={location.id}
            className="text-popover-foreground hover:bg-accent hover:text-accent-foreground"
          >
            {location.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
