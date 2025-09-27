import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type InventoryItem } from "@/services/inventoryDataService";

interface ItemSearchProps {
  selectedItem: InventoryItem | null;
  onItemSelect: (item: InventoryItem) => void;
}

export const ItemSearch = ({ selectedItem, onItemSelect }: ItemSearchProps) => {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [lastToastShown, setLastToastShown] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    console.log('ItemSearch: Loading initial items');
    
    const loadItems = async () => {
      await inventoryDataService.ensureInitialized();
      const items = inventoryDataService.getAllItems();
      setInventoryItems(items);
      // Filter to show only items with available stock
      setFilteredItems(items.filter(item => item.quantity > 0));
    };

    loadItems();

    const unsubscribe = inventoryDataService.subscribe((data) => {
      console.log('ItemSearch: Items updated via subscription', data.length);
      setInventoryItems(data);
      // Re-apply current search filter to new data with availability check
      const filtered = data.filter(item => 
        item.quantity > 0 &&
        (item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.itemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase())))
      );
      setFilteredItems(filtered);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    console.log('ItemSearch: Filtering items with search term:', searchTerm);
    const filtered = inventoryItems.filter(item => 
      // Only show items with available stock for check-out
      item.quantity > 0 &&
      (item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.itemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase())))
    );
    setFilteredItems(filtered);

    // Auto-select item if searching by exact Item ID and there's only one available match
    if (searchTerm.trim()) {
      const exactMatches = inventoryItems.filter(item => 
        item.itemId.toLowerCase() === searchTerm.toLowerCase() && item.quantity > 0
      );
      
      if (exactMatches.length === 1 && selectedItem?.id !== exactMatches[0].id) {
        console.log('ItemSearch: Auto-selecting exact match:', exactMatches[0]);
        onItemSelect(exactMatches[0]);
        const toastKey = `single-${searchTerm}-${exactMatches[0].id}`;
        if (lastToastShown !== toastKey) {
          setLastToastShown(toastKey);
          toast({
            title: "Item Found",
            description: `Auto-selected: ${exactMatches[0].name}`,
          });
        }
      } else if (exactMatches.length > 1) {
        console.log('ItemSearch: Multiple items found with same ID:', exactMatches);
        const toastKey = `multiple-${searchTerm}-${exactMatches.length}`;
        if (lastToastShown !== toastKey) {
          setLastToastShown(toastKey);
          toast({
            title: "Multiple Items Found",
            description: `Found ${exactMatches.length} items with ID ${searchTerm} in different locations. Please select one.`,
          });
        }
      }
    } else {
      // Clear toast tracking when search term is cleared
      setLastToastShown("");
    }
  }, [searchTerm, inventoryItems, selectedItem, onItemSelect, toast]);

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Search className="h-5 w-5" />
          <span>Select Item</span>
        </CardTitle>
        <CardDescription>Search by Item ID, name, part number, or brand (showing available items only)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search Items</Label>
          <Input
            id="search"
            placeholder="Try typing an Item ID (e.g., ARDUINO-001) for quick selection..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-background border-border"
          />
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                selectedItem?.id === item.id
                  ? 'border-accent bg-accent/10'
                  : 'border-border hover:border-accent/50'
              }`}
              onClick={() => {
                console.log('ItemSearch: Item manually selected:', item);
                onItemSelect(item);
              }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{item.name}</h4>
                    <Badge variant="outline" className="text-xs">
                      {item.itemId}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.partNumber}</p>
                  {item.brand && (
                    <p className="text-sm text-muted-foreground">Brand: {item.brand}</p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    Location: {inventoryDataService.getLocationName(item.location)}
                    {item.subLocation && ` - ${item.subLocation}`}
                  </p>
                </div>
                <Badge variant="outline" className="ml-2">
                  Stock: {item.quantity}
                </Badge>
              </div>
            </div>
          ))}
          {filteredItems.length === 0 && searchTerm && (
            <p className="text-center text-muted-foreground py-4">
              No available items found matching your search.
            </p>
          )}
          {filteredItems.length === 0 && !searchTerm && (
            <p className="text-center text-muted-foreground py-4">
              No items with available stock to check out.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
