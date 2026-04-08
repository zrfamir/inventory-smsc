
import { type Location } from "@/types/inventory";

const LOCATIONS_STORAGE_KEY = 'inventory_locations';

class LocationService {
  private locations: Location[] = [];
  private subscribers: Array<(locations: Location[]) => void> = [];
  private isLoaded: boolean = false;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(LOCATIONS_STORAGE_KEY);
      if (stored) {
        this.locations = JSON.parse(stored);
        this.isLoaded = true;
      }
    } catch (error) {
      console.error('Error loading locations from localStorage:', error);
      this.locations = [];
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(LOCATIONS_STORAGE_KEY, JSON.stringify(this.locations));
    } catch (error) {
      console.error('Error saving locations to localStorage:', error);
    }
  }

  subscribe(callback: (locations: Location[]) => void) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  private notify() {
    this.saveToStorage();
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
    // Don't add if already exists
    if (this.locations.find(loc => loc.id === id || loc.name === name)) {
      return;
    }
    this.locations.push({ id, name, subLocations: [] });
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
