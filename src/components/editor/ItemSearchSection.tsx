
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { type InventoryItem } from "@/services/inventoryDataService";

interface ItemSearchSectionProps {
  searchItemId: string;
  setSearchItemId: (value: string) => void;
  onSearchItem: (searchId?: string) => void;
  onClearForm: () => void;
  editingItem: InventoryItem | null;
  isNewItem: boolean;
}

export const ItemSearchSection = ({
  searchItemId,
  setSearchItemId,
  onSearchItem,
  onClearForm,
  editingItem,
  isNewItem
}: ItemSearchSectionProps) => {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>Search Item by ID</CardTitle>
        <CardDescription>
          Enter an item ID to load existing item details for editing, or click "New Item" to create a new item
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              value={searchItemId}
              onChange={(e) => setSearchItemId(e.target.value)}
              placeholder="Enter Item ID (e.g., ARDUINO-001)"
              className="bg-background border-border"
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), onSearchItem())}
            />
          </div>
          <Button type="button" onClick={() => onSearchItem()} variant="outline">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
          <Button type="button" onClick={onClearForm} variant="outline">
            New Item
          </Button>
        </div>
        {editingItem && !isNewItem && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Editing:</strong> {editingItem.name} (ID: {editingItem.itemId})
            </p>
          </div>
        )}
        {isNewItem && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Mode:</strong> Creating new item
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
