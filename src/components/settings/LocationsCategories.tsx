import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Tag, X, Plus, Building, Search, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type Location } from "@/services/inventoryDataService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SinglePhotoUpload } from "@/components/ui/single-photo-upload";

export const LocationsCategories = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [newLocation, setNewLocation] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newSubLocation, setNewSubLocation] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      try {
        await inventoryDataService.ensureInitialized();
        setLocations(inventoryDataService.getLocations());
        setCategories(inventoryDataService.getCategories());
        setBrands(inventoryDataService.getBrands());

        const unsubLoc = inventoryDataService.subscribeToLocations(setLocations);
        const unsubCat = inventoryDataService.subscribeToCategories(setCategories);
        const unsubBrand = inventoryDataService.subscribeToBrands(setBrands);
        return () => { unsubLoc(); unsubCat(); unsubBrand(); };
      } catch (error) {
        console.error("Error loading data:", error);
        toast({ title: "Error", description: "Failed to load data", variant: "destructive" });
        setLocations([]); setCategories([]); setBrands([]);
        return () => {};
      }
    };
    const cleanup = loadData();
    return () => { cleanup.then(fn => fn?.()); };
  }, [toast]);

  // Sort helper
  const sortAlpha = (arr: string[]) => [...arr].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

  const sortedCategories = sortAlpha(categories);
  const sortedBrands = sortAlpha(brands);
  const sortedLocations = [...locations].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));

  // Filter
  const q = searchQuery.toLowerCase();
  const filteredLocations = sortedLocations.filter(l => l.name.toLowerCase().includes(q) || l.subLocations.some(s => s.toLowerCase().includes(q)));
  const filteredCategories = sortedCategories.filter(c => c.toLowerCase().includes(q));
  const filteredBrands = sortedBrands.filter(b => b.toLowerCase().includes(q));

  // Handlers (unchanged logic)
  const handleAddLocation = () => {
    if (!newLocation.trim()) return;
    try {
      inventoryDataService.addLocation(newLocation.trim());
      setNewLocation("");
      toast({ title: "Location Added", description: `${newLocation} has been added.` });
    } catch (error) {
      toast({ title: "Error", description: "Failed to add location", variant: "destructive" });
    }
  };

  const handleRemoveLocation = async (id: string) => {
    try {
      await inventoryDataService.ensureInitialized();
      const allItems = inventoryDataService.getAllItems();
      const count = allItems.filter(item => item.location === id).length;
      if (count > 0) {
        toast({ title: "Cannot Remove", description: `Used by ${count} item(s). Move or delete them first.`, variant: "destructive" });
        return;
      }
      inventoryDataService.removeLocation(id);
      toast({ title: "Location Removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to remove location", variant: "destructive" });
    }
  };

  const handleAddSubLocation = () => {
    if (!newSubLocation.trim() || !selectedLocationId) return;
    try {
      inventoryDataService.addSubLocation(selectedLocationId, newSubLocation.trim());
      setNewSubLocation("");
      toast({ title: "Sub-Location Added", description: `${newSubLocation} has been added.` });
    } catch (error) {
      toast({ title: "Error", description: "Failed to add sub-location", variant: "destructive" });
    }
  };

  const handleRemoveSubLocation = async (locationId: string, subLocation: string) => {
    try {
      await inventoryDataService.ensureInitialized();
      const allItems = inventoryDataService.getAllItems();
      const count = allItems.filter(item => item.location === locationId && item.subLocation === subLocation).length;
      if (count > 0) {
        toast({ title: "Cannot Remove", description: `Used by ${count} item(s).`, variant: "destructive" });
        return;
      }
      inventoryDataService.removeSubLocation(locationId, subLocation);
      toast({ title: "Sub-Location Removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to remove sub-location", variant: "destructive" });
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      await inventoryDataService.addCategory(newCategory.trim());
      setNewCategory("");
      toast({ title: "Category Added", description: `${newCategory} has been added.` });
    } catch (error) {
      toast({ title: "Error", description: "Failed to add category", variant: "destructive" });
    }
  };

  const handleRemoveCategory = async (category: string) => {
    try {
      await inventoryDataService.ensureInitialized();
      const allItems = inventoryDataService.getAllItems();
      const count = allItems.filter(item => item.category === category).length;
      if (count > 0) {
        toast({ title: "Cannot Remove", description: `Used by ${count} item(s).`, variant: "destructive" });
        return;
      }
      await inventoryDataService.removeCategory(category);
      toast({ title: "Category Removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to remove category", variant: "destructive" });
    }
  };

  const handleAddBrand = async () => {
    if (!newBrand.trim()) return;
    try {
      await inventoryDataService.addBrand(newBrand.trim());
      setNewBrand("");
      toast({ title: "Brand Added", description: `${newBrand} has been added.` });
    } catch (error) {
      toast({ title: "Error", description: "Failed to add brand", variant: "destructive" });
    }
  };

  const handleRemoveBrand = async (brand: string) => {
    try {
      await inventoryDataService.ensureInitialized();
      const allItems = inventoryDataService.getAllItems();
      const count = allItems.filter(item => item.brand === brand).length;
      if (count > 0) {
        toast({ title: "Cannot Remove", description: `Used by ${count} item(s).`, variant: "destructive" });
        return;
      }
      await inventoryDataService.removeBrand(brand);
      toast({ title: "Brand Removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to remove brand", variant: "destructive" });
    }
  };

  const EmptyState = ({ label }: { label: string }) => (
    <div className="text-muted-foreground text-sm py-8 text-center border border-dashed border-border rounded-lg">
      No {label} found. Add one above to get started.
    </div>
  );

  const ListItem = ({ name, onRemove, icon }: { name: string; onRemove: () => void; icon?: React.ReactNode }) => (
    <div className="flex items-center justify-between px-4 py-3 rounded-lg border border-border bg-background hover:bg-muted/30 transition-colors group">
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-sm font-medium text-foreground">{name}</span>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={onRemove}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search locations, categories, or brands..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-background border-border"
        />
      </div>

      <Tabs defaultValue="locations" className="w-full">
        <TabsList className="w-full justify-start gap-1 bg-muted/50 p-1 rounded-xl h-auto flex-wrap">
          <TabsTrigger value="locations" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg px-4 py-2.5 text-sm">
            <MapPin className="h-4 w-4" />
            <span>Locations</span>
            <Badge variant="secondary" className="ml-1 text-xs h-5 px-1.5">{locations.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="categories" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg px-4 py-2.5 text-sm">
            <Tag className="h-4 w-4" />
            <span>Categories</span>
            <Badge variant="secondary" className="ml-1 text-xs h-5 px-1.5">{categories.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="brands" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg px-4 py-2.5 text-sm">
            <Building className="h-4 w-4" />
            <span>Brands</span>
            <Badge variant="secondary" className="ml-1 text-xs h-5 px-1.5">{brands.length}</Badge>
          </TabsTrigger>
        </TabsList>

        {/* Locations Tab */}
        <TabsContent value="locations" className="mt-4 space-y-4 animate-fade-slide-in">
          <Card className="border-border">
            <CardContent className="p-4 space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add new location..."
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddLocation()}
                  className="bg-background border-border"
                />
                <Button onClick={handleAddLocation} size="sm" className="shrink-0 gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>

              {filteredLocations.length === 0 ? (
                <EmptyState label="locations" />
              ) : (
                <div className="space-y-2">
                  {filteredLocations.map((location) => (
                    <div key={location.id} className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors group">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <MapPin className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-foreground">{location.name}</span>
                            <p className="text-xs text-muted-foreground">
                              {location.subLocations.length} sub-location{location.subLocations.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <SinglePhotoUpload
                            photo={location.photo}
                            onChange={(p) => inventoryDataService.setLocationPhoto(location.id, p)}
                            label={`${location.name} photo`}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveLocation(location.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Sub-locations */}
                      <div className="px-4 pb-3 space-y-2">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Add sub-location..."
                            value={selectedLocationId === location.id ? newSubLocation : ""}
                            onChange={(e) => { setSelectedLocationId(location.id); setNewSubLocation(e.target.value); }}
                            onKeyDown={(e) => e.key === 'Enter' && selectedLocationId === location.id && handleAddSubLocation()}
                            className="bg-muted/30 border-border text-sm h-9"
                          />
                          <Button
                            onClick={() => { setSelectedLocationId(location.id); handleAddSubLocation(); }}
                            size="sm"
                            variant="outline"
                            disabled={selectedLocationId !== location.id || !newSubLocation.trim()}
                            className="h-9 shrink-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        {location.subLocations.length > 0 && (
                          <div className="space-y-1">
                            {[...location.subLocations].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })).map((subLoc) => (
                              <div key={subLoc} className="flex items-center justify-between pl-6 pr-2 py-1.5 rounded-md hover:bg-muted/40 transition-colors group/sub">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <ChevronRight className="h-3 w-3" />
                                  {subLoc}
                                </div>
                                <div className="flex items-center gap-2">
                                  <SinglePhotoUpload
                                    photo={location.subLocationPhotos?.[subLoc]}
                                    onChange={(p) => inventoryDataService.setSubLocationPhoto(location.id, subLoc, p)}
                                    label={`${subLoc} photo`}
                                  />
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRemoveSubLocation(location.id, subLoc)}
                                    className="opacity-0 group-hover/sub:opacity-100 transition-opacity text-destructive hover:text-destructive h-6 w-6 p-0"
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="mt-4 space-y-4 animate-fade-slide-in">
          <Card className="border-border">
            <CardContent className="p-4 space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add new category..."
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                  className="bg-background border-border"
                />
                <Button onClick={handleAddCategory} size="sm" className="shrink-0 gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>

              {filteredCategories.length === 0 ? (
                <EmptyState label="categories" />
              ) : (
                <div className="space-y-1.5">
                  {filteredCategories.map((category) => (
                    <ListItem
                      key={category}
                      name={category}
                      onRemove={() => handleRemoveCategory(category)}
                      icon={<div className="h-7 w-7 rounded-md bg-accent/10 flex items-center justify-center"><Tag className="h-3.5 w-3.5 text-accent" /></div>}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Brands Tab */}
        <TabsContent value="brands" className="mt-4 space-y-4 animate-fade-slide-in">
          <Card className="border-border">
            <CardContent className="p-4 space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add new brand..."
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddBrand()}
                  className="bg-background border-border"
                />
                <Button onClick={handleAddBrand} size="sm" className="shrink-0 gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>

              {filteredBrands.length === 0 ? (
                <EmptyState label="brands" />
              ) : (
                <div className="space-y-1.5">
                  {filteredBrands.map((brand) => (
                    <ListItem
                      key={brand}
                      name={brand}
                      onRemove={() => handleRemoveBrand(brand)}
                      icon={<div className="h-7 w-7 rounded-md bg-secondary/50 flex items-center justify-center"><Building className="h-3.5 w-3.5 text-secondary-foreground" /></div>}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
