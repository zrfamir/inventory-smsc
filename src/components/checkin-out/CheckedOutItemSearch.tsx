import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type InventoryItem } from "@/services/inventoryDataService";
import { checkoutTrackingService, type CheckedOutItem } from "@/services/checkoutTrackingService";

interface CheckedOutItemSearchProps {
  selectedItem: InventoryItem | null;
  onItemSelect: (item: InventoryItem) => void;
}

export const CheckedOutItemSearch = ({ selectedItem, onItemSelect }: CheckedOutItemSearchProps) => {
  const [checkedOutItems, setCheckedOutItems] = useState<CheckedOutItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<CheckedOutItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [lastToastShown, setLastToastShown] = useState<string>("");
  const { toast } = useToast();

  const loadCheckedOutItems = async () => {
    try {
      setIsLoading(true);
      const items = await checkoutTrackingService.getCheckedOutItems();
      console.log('DEBUG: Loaded checked out items:', items);
      console.log('DEBUG: Items with A001:', items.filter(item => item.itemId === 'A001'));
      setCheckedOutItems(items);
      setFilteredItems(items);
    } catch (error) {
      console.error('Error loading checked out items:', error);
      toast({
        title: "Error",
        description: "Failed to load checked out items.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCheckedOutItems();

    // Subscribe to inventory changes to refresh checked out items
    const unsubscribe = inventoryDataService.subscribe(() => {
      loadCheckedOutItems();
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const filtered = checkedOutItems.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.itemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredItems(filtered);

    // Auto-select item if searching by exact Item ID and there's only one match
    if (searchTerm.trim()) {
      const exactMatches = checkedOutItems.filter(item => 
        item.itemId.toLowerCase() === searchTerm.toLowerCase()
      );
      
      if (exactMatches.length === 1 && selectedItem?.id !== exactMatches[0].id) {
        onItemSelect(exactMatches[0]);
        const toastKey = `single-checkout-${searchTerm}-${exactMatches[0].id}`;
        if (lastToastShown !== toastKey) {
          setLastToastShown(toastKey);
          toast({
            title: "Checked Out Item Found",
            description: `Auto-selected: ${exactMatches[0].name} (${exactMatches[0].checkedOutQuantity} units out)`,
          });
        }
      } else if (exactMatches.length > 1) {
        const toastKey = `multiple-checkout-${searchTerm}-${exactMatches.length}`;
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
  }, [searchTerm, checkedOutItems, selectedItem, onItemSelect, toast]);

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Search className="h-5 w-5" />
          <span>Select Item to Return</span>
        </CardTitle>
        <CardDescription>Search loaned items that can be returned to inventory</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search Loaned Items</Label>
          <Input
            id="search"
            placeholder="Search loaned items by ID, name, part number, or brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-background border-border"
          />
        </div>

        {isLoading ? (
          <div className="text-center py-4">
            <p className="text-muted-foreground">Loading checked out items...</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedItem?.id === item.id
                    ? 'border-accent bg-accent/10'
                    : 'border-border hover:border-accent/50'
                }`}
                onClick={() => {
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
                    {item.lastCheckoutUser && (
                      <p className="text-sm text-orange-600">
                        Last checked out by: {item.lastCheckoutUser}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="outline" className="ml-2">
                      Stock: {item.quantity}
                    </Badge>
                     <Badge variant="destructive" className="ml-2">
                       On Loan: {item.checkedOutQuantity}
                     </Badge>
                  </div>
                </div>
              </div>
            ))}
            {filteredItems.length === 0 && !isLoading && searchTerm && (
              <p className="text-center text-muted-foreground py-4">
                No loaned items found matching your search.
              </p>
            )}
            {filteredItems.length === 0 && !isLoading && !searchTerm && (
              <p className="text-center text-muted-foreground py-4">
                No items are currently on loan for return.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};