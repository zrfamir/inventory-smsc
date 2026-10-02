import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody } from "@/components/ui/table";
import { Search, FileEdit, Trash2, Camera } from "lucide-react";
import { InventoryTableHeader } from "@/components/inventory/InventoryTableHeader";
import { EditItemDialog } from "@/components/EditItemDialog";
import { DeleteItemDialog } from "@/components/DeleteItemDialog";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { useTableSorting } from "@/hooks/useTableSorting";
import { useToast } from "@/hooks/use-toast";
import { type InventoryItem } from "@/services/inventoryDataService";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { AlertTriangle } from "lucide-react";
import { LowStockAnalyzer } from "@/services/lowStockAnalyzer";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { LocationPhotoDialog } from "@/components/ui/location-photo-dialog";
import { inventoryDataService } from "@/services/inventoryDataService";

interface ItemManagementRowProps {
  item: InventoryItem;
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
  getCategoryColor: (category: string) => string;
  getLocationDisplayName: (locationId: string) => string;
}

const ItemManagementRow = ({ 
  item, 
  onEdit, 
  onDelete,
  getCategoryColor, 
  getLocationDisplayName 
}: ItemManagementRowProps) => {
  const analysis = LowStockAnalyzer.analyzeItem(item);
  const isLowStock = analysis.isLowStock && !analysis.isOutOfStock;
  const isOutOfStock = analysis.isOutOfStock;
  const [photoDialog, setPhotoDialog] = useState<{ open: boolean; sub?: string }>({ open: false });

  const locationName = item.location || "";
  const all = inventoryDataService.getLocations();
  const locationEntry =
    all.find((l) => l.name === locationName) ||
    all.find((l) => l.id === locationName);
  const hasLocationPhoto = !!locationEntry?.photo;
  const hasSubPhoto = !!(item.subLocation && locationEntry?.subLocationPhotos?.[item.subLocation]);

  return (
    <>
    <TableRow className="border-border hover:bg-muted/50 h-12">
      <TableCell className="font-mono text-sm text-foreground font-medium py-2 w-[8%]">
        <div className="flex items-center gap-2">
          {item.itemId || 'N/A'}
          {isOutOfStock && (
            <AlertTriangle className="h-4 w-4 text-red-500" />
          )}
          {isLowStock && !isOutOfStock && (
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          )}
        </div>
      </TableCell>
      <TableCell className="py-2 w-[20%]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="font-medium text-foreground truncate">
            {item.name || 'Unnamed Item'}
          </div>
          {item.description && (
            <InfoTooltip content={item.description} iconSize={12} />
          )}
        </div>
      </TableCell>
      <TableCell className="py-2 w-[8%]">
        {item.images && item.images.length > 0 && (
          <div className="flex -space-x-1">
            {item.images.slice(0, 3).map((image, index) => (
              <div key={index} className="w-8 h-8 rounded-full border-2 border-background overflow-hidden hover:z-10 hover:scale-110 transition-transform">
                <img
                  src={image}
                  alt={`${item.name} ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            {item.images.length > 3 && (
              <div className="w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs text-muted-foreground hover:z-10 hover:scale-110 transition-transform">
                +{item.images.length - 3}
              </div>
            )}
          </div>
        )}
      </TableCell>
      <TableCell className="font-mono text-sm text-foreground py-2 w-[12%] truncate">
        {item.partNumber || 'N/A'}
      </TableCell>
      <TableCell className="text-foreground py-2 w-[10%] truncate">
        {item.brand || 'N/A'}
      </TableCell>
      <TableCell className="py-2 w-[10%]">
        <Badge className={`${getCategoryColor(item.category || 'Unknown')} truncate max-w-full`}>
          {item.category || 'Unknown'}
        </Badge>
      </TableCell>
      <TableCell className="py-2 w-[7%]">
        <span className={`font-semibold ${
          isOutOfStock ? 'text-red-500' : 
          isLowStock ? 'text-yellow-600' : 
          'text-foreground'
        }`}>
          {item.quantity || 0}
        </span>
      </TableCell>
      <TableCell className="text-foreground py-2 w-[9%]">
        {locationName ? (
          <button
            type="button"
            onClick={() => setPhotoDialog({ open: true })}
            className="font-medium truncate inline-flex items-center gap-1 hover:text-primary transition-colors max-w-full"
          >
            <span className="truncate">{getLocationDisplayName(locationName)}</span>
            {hasLocationPhoto && <Camera className="h-3 w-3 opacity-70 shrink-0" />}
          </button>
        ) : (
          <div className="font-medium truncate">{getLocationDisplayName(locationName)}</div>
        )}
      </TableCell>
      <TableCell className="text-foreground py-2 w-[9%]">
        {item.subLocation && (
          <button
            type="button"
            onClick={() => setPhotoDialog({ open: true, sub: item.subLocation })}
            className="text-sm text-muted-foreground truncate inline-flex items-center gap-1 hover:text-primary transition-colors max-w-full"
          >
            <span className="truncate">{item.subLocation}</span>
            {hasSubPhoto && <Camera className="h-3 w-3 opacity-70 shrink-0" />}
          </button>
        )}
      </TableCell>
      <TableCell className="py-2 w-[7%]">
        <div className="flex gap-1">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onEdit(item)}
            className="text-muted-foreground hover:text-primary hover:bg-accent/10 h-8 w-8 p-0"
          >
            <FileEdit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onDelete(item)}
            className="text-muted-foreground hover:text-red-500 hover:bg-red-500/10 h-8 w-8 p-0"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
    <LocationPhotoDialog
      open={photoDialog.open}
      onOpenChange={(open) => setPhotoDialog({ open, sub: open ? photoDialog.sub : undefined })}
      locationName={locationName}
      subLocationName={photoDialog.sub}
    />
    </>
  );
};

export const ItemManagement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: inventoryData, updateItem, deleteItem } = useUnifiedInventoryData();
  const [searchTerm, setSearchTerm] = useState("");
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);

  // Filter data based on search term
  const filteredData = inventoryData.filter(item => 
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.itemId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.partNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.brand?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { sortedData, handleSort, getSortIcon } = useTableSorting(filteredData);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Electronics":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "Mechanical":
        return "bg-green-500/10 text-green-400 border-green-500/20";
      case "Tools":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "Fasteners":
        return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      case "Electrical":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  const getLocationDisplayName = (location: string) => location || 'Unknown Location';

  const handleEditItem = (item: InventoryItem) => {
    setEditingItem(item);
  };

  const handleUpdateItem = async (updatedItem: InventoryItem) => {
    try {
      await updateItem(updatedItem);
      setEditingItem(null);
      toast({
        title: "Item Updated",
        description: `${updatedItem.name} has been updated successfully.`,
      });
    } catch (error) {
      console.error("Error updating item:", error);
      toast({
        title: "Error",
        description: "Failed to update item",
        variant: "destructive",
      });
    }
  };

  const handleDeleteItem = (item: InventoryItem) => {
    setDeletingItem(item);
  };

  const handleConfirmDelete = async () => {
    if (deletingItem) {
      try {
        await deleteItem(deletingItem.id);
        toast({
          title: "Item Deleted",
          description: `${deletingItem.name} has been removed from inventory.`,
          variant: "destructive",
        });
        setDeletingItem(null);
      } catch (error) {
        console.error("Error deleting item:", error);
        toast({
          title: "Error",
          description: "Failed to delete item",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <>
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-3">
            Manage Items ({sortedData.length})
            <div className="relative ml-auto max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="relative overflow-y-auto overflow-x-hidden border border-border rounded-md w-full" style={{ maxHeight: '70vh' }}>
            <table className="w-full caption-bottom text-sm table-fixed">
              <InventoryTableHeader onSort={handleSort} getSortIcon={getSortIcon} showActions />
              <tbody className="[&_tr:last-child]:border-0">
                {sortedData.map((item) => (
                  <ItemManagementRow
                    key={item.id}
                    item={item}
                    onEdit={handleEditItem}
                    onDelete={handleDeleteItem}
                    getCategoryColor={getCategoryColor}
                    getLocationDisplayName={getLocationDisplayName}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <EditItemDialog
        item={editingItem}
        open={!!editingItem}
        onOpenChange={(open) => !open && setEditingItem(null)}
        onUpdateItem={handleUpdateItem}
      />

      {deletingItem && (
        <DeleteItemDialog
          item={deletingItem}
          open={!!deletingItem}
          onOpenChange={(open) => !open && setDeletingItem(null)}
          onConfirmDelete={handleConfirmDelete}
        />
      )}
    </>
  );
};