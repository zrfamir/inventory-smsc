import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { InventoryTableHeader } from "@/components/inventory/InventoryTableHeader";
import { InventoryTableRow } from "@/components/inventory/InventoryTableRow";
import { EditItemDialog } from "@/components/EditItemDialog";
import { DeleteItemDialog } from "@/components/DeleteItemDialog";
import { ItemDetailsDialog } from "@/components/ui/item-details-dialog";
import { useTableSorting } from "@/hooks/useTableSorting";
import { useToast } from "@/hooks/use-toast";
import { type InventoryItem } from "@/services/inventoryDataService";

interface ImprovedInventoryTableProps {
  data: InventoryItem[];
  onEdit: (item: InventoryItem) => void;
  onUpdate?: (item: InventoryItem) => Promise<InventoryItem>;
  onDelete?: (itemId: string) => Promise<void>;
  getCategoryColor: (category: string) => string;
  getLocationDisplayName: (location: string) => string;
}

const ITEMS_PER_PAGE_OPTIONS = [25, 50, 100, 200];

export const ImprovedInventoryTable = ({
  data,
  onEdit,
  onUpdate,
  onDelete,
  getCategoryColor,
  getLocationDisplayName
}: ImprovedInventoryTableProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);
  const [viewingItem, setViewingItem] = useState<InventoryItem | null>(null);
  const { toast } = useToast();
  
  const { sortedData, handleSort, getSortIcon } = useTableSorting(data);
  
  // Pagination calculations
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = sortedData.slice(startIndex, endIndex);
  
  const handlePageChange = (newPage: number) => {
    setCurrentPage(Math.max(1, Math.min(newPage, totalPages)));
  };
  
  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  const handleEditItem = (item: InventoryItem) => {
    setEditingItem(item);
  };

  const handleUpdateItem = async (updatedItem: InventoryItem) => {
    if (!onUpdate) {
      console.warn("Update functionality not provided");
      return;
    }
    
    try {
      await onUpdate(updatedItem);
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
    if (!onDelete) {
      console.warn("Delete functionality not provided");
      toast({
        title: "Feature Not Available",
        description: "Delete functionality is not available in this view.",
        variant: "destructive",
      });
      return;
    }
    setDeletingItem(item);
  };

  const handleConfirmDelete = async () => {
    if (deletingItem && onDelete) {
      try {
        await onDelete(deletingItem.id.toString());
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
        <CardContent className="p-0">
          {/* Pagination Controls - Top */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1}-{Math.min(endIndex, sortedData.length)} of {sortedData.length} items
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Items per page:</span>
                <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                  <SelectTrigger className="w-20 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ITEMS_PER_PAGE_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option.toString()}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <div className="flex items-center gap-1">
                <span className="text-sm text-muted-foreground">Page</span>
                <span className="text-sm font-medium">{currentPage}</span>
                <span className="text-sm text-muted-foreground">of {totalPages}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Table with sticky header - custom structure to avoid wrapper overflow issues */}
          <div className="relative overflow-auto border border-border rounded-md" style={{ maxHeight: '70vh' }} aria-describedby="inventory-table">
            <table className="w-full caption-bottom text-sm">
              <InventoryTableHeader onSort={handleSort} getSortIcon={getSortIcon} />
              <tbody className="[&_tr:last-child]:border-0">
                {paginatedData.map((item) => (
                  <InventoryTableRow
                    key={item.id}
                    item={item}
                    onEdit={handleEditItem}
                    onDelete={handleDeleteItem}
                    onView={setViewingItem}
                    getCategoryColor={getCategoryColor}
                    getLocationDisplayName={getLocationDisplayName}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls - Bottom */}
          <div className="flex items-center justify-center p-4 border-t border-border bg-muted/30">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
              >
                First
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              {/* Page numbers */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      className="w-8 h-8 p-0"
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
              >
                Last
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <EditItemDialog
        item={editingItem}
        open={!!editingItem}
        onOpenChange={(open) => !open && setEditingItem(null)}
        onUpdateItem={handleUpdateItem}
      />

      <ItemDetailsDialog
        item={viewingItem}
        open={!!viewingItem}
        onOpenChange={(open) => !open && setViewingItem(null)}
        getLocationDisplayName={getLocationDisplayName}
        getCategoryColor={getCategoryColor}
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