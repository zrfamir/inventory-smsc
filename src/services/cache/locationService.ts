
import { inventoryLogService } from "@/services";
import { type Location } from "@/types/inventory";

class LocationService {
  private locations: Location[] = [];
  private subscribers: Array<(locations: Location[]) => void> = [];

  subscribe(callback: (locations: Location[]) => void) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  private notify() {
    this.subscribers.forEach(callback => callback([...this.locations]));
  }

  getLocations(): Location[] {
    return [...this.locations];
  }

  getLocationName(locationId: string): string {
    const location = this.locations.find(loc => loc.id === locationId);
    return location ? location.name : locationId;
  }

  getSubLocationsByName(locationName: string): string[] {
    const location = this.locations.find(loc => loc.name === locationName);
    return location ? location.subLocations : [];
  }

  addLocation(name: string): void {
    const id = name.toLowerCase().replace(/\s+/g, '-');
    this.locations.push({ id, name, subLocations: [] });
    
    // Note: Location operations don't need inventory logging since they don't affect actual inventory items
    
    this.notify();
  }

  removeLocation(id: string): void {
    const location = this.locations.find(loc => loc.id === id);
    if (location) {
      this.locations = this.locations.filter(loc => loc.id !== id);
      this.notify();
    }
  }

  addSubLocation(locationId: string, subLocation: string): void {
    const location = this.locations.find(loc => loc.id === locationId);
    if (location && !location.subLocations.includes(subLocation)) {
      location.subLocations.push(subLocation);
      this.notify();
    }
  }

  removeSubLocation(locationId: string, subLocation: string): void {
    const location = this.locations.find(loc => loc.id === locationId);
    if (location) {
      location.subLocations = location.subLocations.filter(sub => sub !== subLocation);
      this.notify();
    }
  }

  getLocationCount(): number {
    return this.locations.length;
  }
}

export const locationService = new LocationService();
