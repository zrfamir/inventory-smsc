import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, Plus, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { localMultiLocationInventoryService as multiLocationInventoryService } from "@/services/localStorage/localMultiLocationInventoryService";
import { type MultiLocationItem } from "@/types/multiLocationInventory";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService } from "@/services/inventoryDataService";

interface ItemSearchFormProps {
  onItemFound: (item: MultiLocationItem) => void;
  onCreateNew: () => void;
}

export const ItemSearchForm = ({ onItemFound, onCreateNew }: ItemSearchFormProps) => {
  const [searchId, setSearchId] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const { toast } = useToast();

  const handleSearch = async () => {
    const inputId = searchId.trim();
    if (!inputId) {
      setSearchError("Please enter an Item ID to search");
      return;
    }

    setIsSearching(true);
    setSearchError("");

    try {
      // 1) Try multi-location store (exact)
      let foundItem = await multiLocationInventoryService.getItemByItemId(inputId);

      // 2) Try case-insensitive match in multi-location store
      if (!foundItem) {
        const all = await multiLocationInventoryService.getAllItemsWithLocations();
        foundItem = all.find(i => i.template.itemId.toLowerCase() === inputId.toLowerCase()) || null;
      }

      // 3) Fallback: migrate from legacy inventory store if exists
      if (!foundItem) {
        await inventoryDataService.ensureInitialized();
        const legacyMatches = inventoryDataService
          .getAllItems()
          .filter(i => i.itemId?.toLowerCase() === inputId.toLowerCase());

        if (legacyMatches.length > 0) {
          const base = legacyMatches[0];
          // Create template if it doesn't exist yet
          try {
            await multiLocationInventoryService.createItemTemplate({
              itemId: base.itemId,
              name: base.name || base.partNumber || base.itemId,
              partNumber: base.partNumber,
              category: base.category || 'Stock',
              brand: base.brand,
              description: base.description,
              stockAlertEnabled: base.stockAlertEnabled ?? true,
            });
          } catch (e) {
            // If template already exists, ignore
          }

          // Create a location per legacy record
          const allAfterTemplate = await multiLocationInventoryService.getAllItemsWithLocations();
          const template = allAfterTemplate.find(i => i.template.itemId === base.itemId)?.template;
          if (template) {
            for (const rec of legacyMatches) {
              try {
                await multiLocationInventoryService.createItemLocation({
                  itemTemplateId: template.id,
                  location: rec.location,
                  subLocation: rec.subLocation,
                  quantity: rec.quantity,
                  lowStockThreshold: rec.lowStockThreshold,
                });
              } catch (_) {
                // ignore duplicates
              }
            }
            foundItem = await multiLocationInventoryService.getItemByItemId(base.itemId);
            if (foundItem) {
              toast({ title: 'Legacy Item Imported', description: `Imported ${foundItem.template.name} from legacy data.` });
            }
          }
        }
      }

      if (foundItem) {
        onItemFound(foundItem);
      } else {
        setSearchError(`No item found with ID: ${searchId}`);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchError("An error occurred while searching");
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Find Existing Item
        </CardTitle>
        <CardDescription>
          Search for an existing item by its ID to edit, or create a new item
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="searchId">Item ID</Label>
          <div className="flex gap-2">
            <Input
              id="searchId"
              value={searchId}
              onChange={(e) => {
                setSearchId(e.target.value);
                if (searchError) setSearchError("");
              }}
              onKeyPress={handleKeyPress}
              placeholder="e.g., ARDUINO-001, ELEC-RES-1234"
              className="flex-1"
            />
            <Button 
              type="button" 
              onClick={handleSearch}
              disabled={isSearching || !searchId.trim()}
              className="min-w-[100px]"
            >
              {isSearching ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </>
              )}
            </Button>
          </div>
        </div>

        {searchError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{searchError}</AlertDescription>
          </Alert>
        )}

        <div className="flex items-center gap-4 pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            Don't have an Item ID?
          </div>
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => {
              console.log('Create New Item button clicked');
              onCreateNew();
            }}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create New Item
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};