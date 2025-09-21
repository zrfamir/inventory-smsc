import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Tag, X, Plus, Building } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type Location } from "@/services/inventoryDataService";

export const LocationsCategories = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [newLocation, setNewLocation] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newSubLocation, setNewSubLocation] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Loading settings data...');
        // Ensure all data is loaded from database
        await inventoryDataService.ensureInitialized();
        
        // Initial load
        const initialLocations = inventoryDataService.getLocations();
        const initialCategories = inventoryDataService.getCategories();
        const initialBrands = inventoryDataService.getBrands();
        
        console.log('Initial categories:', initialCategories);
        console.log('Initial brands:', initialBrands);
        
        setLocations(initialLocations);
        setCategories(initialCategories);
        setBrands(initialBrands);

        // Subscribe to location changes
        const unsubscribeLocations = inventoryDataService.subscribeToLocations(setLocations);
        
        // Set up polling for categories and brands since they don't have real-time subscriptions
        const refreshCategoriesAndBrands = async () => {
          try {
            await inventoryDataService.refreshCategoriesAndBrands();
            const updatedCategories = inventoryDataService.getCategories();
            const updatedBrands = inventoryDataService.getBrands();
            
            setCategories(updatedCategories);
            setBrands(updatedBrands);
          } catch (error) {
            console.error('Failed to refresh categories and brands:', error);
          }
        };

        // Refresh every 5 seconds to catch any changes
        const intervalId = setInterval(refreshCategoriesAndBrands, 5000);

        return () => {
          unsubscribeLocations();
          clearInterval(intervalId);
        };
      } catch (error) {
        console.error("Error loading data:", error);
        toast({
          title: "Error",
          description: "Failed to load locations, categories, and brands",
          variant: "destructive",
        });
        
        // Set empty states on error
        setLocations([]);
        setCategories([]);
        setBrands([]);
      }
    };

    const cleanup = loadData();
    
    return () => {
      cleanup.then(cleanupFn => cleanupFn?.());
    };
  }, [toast]);

  const handleAddLocation = () => {
    if (!newLocation.trim()) return;
    
    try {
      inventoryDataService.addLocation(newLocation.trim());
      setNewLocation("");
      toast({
        title: "Location Added",
        description: `${newLocation} has been added to locations.`,
      });
    } catch (error) {
      console.error("Error adding location:", error);
      toast({
        title: "Error",
        description: "Failed to add location",
        variant: "destructive",
      });
    }
  };

  const handleRemoveLocation = async (id: string) => {
    try {
      // Check if any items are using this location
      await inventoryDataService.ensureInitialized();
      const allItems = inventoryDataService.getAllItems();
      const itemsInLocation = allItems.filter(item => item.location === id);
      
      if (itemsInLocation.length > 0) {
        toast({
          title: "Cannot Remove Location",
          description: `This location is being used by ${itemsInLocation.length} item(s). Please move or delete those items first.`,
          variant: "destructive",
        });
        return;
      }

      inventoryDataService.removeLocation(id);
      toast({
        title: "Location Removed",
        description: "Location has been removed.",
      });
    } catch (error) {
      console.error("Error removing location:", error);
      toast({
        title: "Error",
        description: "Failed to remove location",
        variant: "destructive",
      });
    }
  };

  const handleAddSubLocation = () => {
    if (!newSubLocation.trim() || !selectedLocationId) return;
    
    try {
      inventoryDataService.addSubLocation(selectedLocationId, newSubLocation.trim());
      setNewSubLocation("");
      toast({
        title: "Sub-Location Added",
        description: `${newSubLocation} has been added.`,
      });
    } catch (error) {
      console.error("Error adding sub-location:", error);
      toast({
        title: "Error",
        description: "Failed to add sub-location",
        variant: "destructive",
      });
    }
  };

  const handleRemoveSubLocation = async (locationId: string, subLocation: string) => {
    try {
      // Check if any items are using this sub-location
      await inventoryDataService.ensureInitialized();
      const allItems = inventoryDataService.getAllItems();
      const itemsInSubLocation = allItems.filter(item => 
        item.location === locationId && item.subLocation === subLocation
      );
      
      if (itemsInSubLocation.length > 0) {
        toast({
          title: "Cannot Remove Sub-Location",
          description: `This sub-location is being used by ${itemsInSubLocation.length} item(s). Please move or delete those items first.`,
          variant: "destructive",
        });
        return;
      }

      inventoryDataService.removeSubLocation(locationId, subLocation);
      toast({
        title: "Sub-Location Removed",
        description: "Sub-location has been removed.",
      });
    } catch (error) {
      console.error("Error removing sub-location:", error);
      toast({
        title: "Error",
        description: "Failed to remove sub-location",
        variant: "destructive",
      });
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    
    try {
      await inventoryDataService.addCategory(newCategory.trim());
      
      // Immediately refresh the categories list
      const updatedCategories = inventoryDataService.getCategories();
      setCategories(updatedCategories);
      
      setNewCategory("");
      toast({
        title: "Category Added",
        description: `${newCategory} has been added to categories.`,
      });
    } catch (error) {
      console.error("Error adding category:", error);
      toast({
        title: "Error",
        description: "Failed to add category",
        variant: "destructive",
      });
    }
  };

  const handleRemoveCategory = async (category: string) => {
    try {
      // Check if any items are using this category
      await inventoryDataService.ensureInitialized();
      const allItems = inventoryDataService.getAllItems();
      const itemsInCategory = allItems.filter(item => item.category === category);
      
      if (itemsInCategory.length > 0) {
        toast({
          title: "Cannot Remove Category",
          description: `This category is being used by ${itemsInCategory.length} item(s). Please change the category for those items first.`,
          variant: "destructive",
        });
        return;
      }

      await inventoryDataService.removeCategory(category);
      
      // Immediately refresh the categories list
      const updatedCategories = inventoryDataService.getCategories();
      setCategories(updatedCategories);
      
      toast({
        title: "Category Removed",
        description: "Category has been removed.",
      });
    } catch (error) {
      console.error("Error removing category:", error);
      toast({
        title: "Error",
        description: "Failed to remove category",
        variant: "destructive",
      });
    }
  };

  const handleAddBrand = async () => {
    if (!newBrand.trim()) return;
    
    try {
      await inventoryDataService.addBrand(newBrand.trim());
      
      // Immediately refresh the brands list
      const updatedBrands = inventoryDataService.getBrands();
      setBrands(updatedBrands);
      
      setNewBrand("");
      toast({
        title: "Brand Added",
        description: `${newBrand} has been added to brands.`,
      });
    } catch (error) {
      console.error("Error adding brand:", error);
      toast({
        title: "Error",
        description: "Failed to add brand",
        variant: "destructive",
      });
    }
  };

  const handleRemoveBrand = async (brand: string) => {
    try {
      // Check if any items are using this brand
      await inventoryDataService.ensureInitialized();
      const allItems = inventoryDataService.getAllItems();
      const itemsWithBrand = allItems.filter(item => item.brand === brand);
      
      if (itemsWithBrand.length > 0) {
        toast({
          title: "Cannot Remove Brand",
          description: `This brand is being used by ${itemsWithBrand.length} item(s). Please change the brand for those items first.`,
          variant: "destructive",
        });
        return;
      }

      await inventoryDataService.removeBrand(brand);
      
      // Immediately refresh the brands list
      const updatedBrands = inventoryDataService.getBrands();
      setBrands(updatedBrands);
      
      toast({
        title: "Brand Removed",
        description: "Brand has been removed.",
      });
    } catch (error) {
      console.error("Error removing brand:", error);
      toast({
        title: "Error",
        description: "Failed to remove brand",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MapPin className="h-5 w-5 text-accent" />
          <span>Locations, Categories & Brands Management</span>
        </CardTitle>
        <CardDescription>
          Manage locations, sub-locations, categories, and brands for inventory items
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Locations Section */}
        <div className="space-y-4">
          <div>
            <Label className="flex items-center space-x-2 mb-3">
              <MapPin className="h-4 w-4" />
              <span>Locations</span>
            </Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input 
                  placeholder="Add new location..." 
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="bg-background border-border"
                />
                <Button onClick={handleAddLocation} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {locations.map((location) => (
                  <div key={location.id} className="border border-border rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{location.name}</span>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleRemoveLocation(location.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="ml-4">
                      <div className="flex gap-2 mb-2">
                        <Input 
                          placeholder="Add sub-location..." 
                          value={selectedLocationId === location.id ? newSubLocation : ""}
                          onChange={(e) => {
                            setSelectedLocationId(location.id);
                            setNewSubLocation(e.target.value);
                          }}
                          className="bg-background border-border text-sm"
                          size={undefined}
                        />
                        <Button 
                          onClick={handleAddSubLocation} 
                          size="sm"
                          disabled={selectedLocationId !== location.id}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {location.subLocations.map((subLoc) => (
                          <Badge 
                            key={subLoc} 
                            variant="outline" 
                            className="text-xs cursor-pointer hover:bg-red-50"
                            onClick={() => handleRemoveSubLocation(location.id, subLoc)}
                          >
                            {subLoc}
                            <X className="h-3 w-3 ml-1" />
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Categories Section */}
          <div>
            <Label className="flex items-center space-x-2 mb-3">
              <Tag className="h-4 w-4" />
              <span>Categories</span>
            </Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input 
                  placeholder="Add new category..." 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="bg-background border-border"
                />
                <Button onClick={handleAddCategory} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.length === 0 ? (
                  <div className="text-muted-foreground text-sm py-4 px-2 border border-dashed border-border rounded-lg w-full text-center">
                    No categories available. Add a category to get started.
                  </div>
                ) : (
                  categories.map((category) => (
                    <Badge 
                      key={category} 
                      className="px-3 py-1 cursor-pointer hover:bg-red-50"
                      onClick={() => handleRemoveCategory(category)}
                    >
                      {category}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Brands Section */}
          <div>
            <Label className="flex items-center space-x-2 mb-3">
              <Building className="h-4 w-4" />
              <span>Brands</span>
            </Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input 
                  placeholder="Add new brand..." 
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  className="bg-background border-border"
                />
                <Button onClick={handleAddBrand} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {brands.length === 0 ? (
                  <div className="text-muted-foreground text-sm py-4 px-2 border border-dashed border-border rounded-lg w-full text-center">
                    No brands available. Add a brand to get started.
                  </div>
                ) : (
                  brands.map((brand) => (
                    <Badge 
                      key={brand} 
                      variant="secondary"
                      className="px-3 py-1 cursor-pointer hover:bg-red-50"
                      onClick={() => handleRemoveBrand(brand)}
                    >
                      {brand}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
