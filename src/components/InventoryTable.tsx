
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody } from "@/components/ui/table";
import { EditItemDialog } from "@/components/EditItemDialog";
import { DeleteItemDialog } from "@/components/DeleteItemDialog";
import { InventoryTableHeader } from "@/components/inventory/InventoryTableHeader";
import { InventoryTableRow } from "@/components/inventory/InventoryTableRow";
import { useInventoryTable } from "@/hooks/useInventoryTable";
import { useTableSorting } from "@/hooks/useTableSorting";

interface InventoryTableProps {
  searchTerm: string;
  selectedLocation: string;
  onEditItem?: (item: any) => void;
  onQuickCheckIn?: (item: any) => void;
  onQuickCheckOut?: (item: any) => void;
}

export const InventoryTable = ({ 
  searchTerm, 
  selectedLocation, 
  onEditItem,
  onQuickCheckIn,
  onQuickCheckOut
}: InventoryTableProps) => {
  const {
    inventoryData,
    editingItem,
    deletingItem,
    setEditingItem,
    setDeletingItem,
    handleEditItem,
    handleUpdateItem,
    handleDeleteItem,
    handleConfirmDelete,
    getCategoryColor,
    getLocationDisplayName,
    filterData
  } = useInventoryTable();

  const filteredData = filterData(inventoryData, searchTerm, selectedLocation);
  const { sortedData, handleSort, getSortIcon } = useTableSorting(filteredData);

  return (
    <>
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">
            Inventory Items ({sortedData.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative max-h-[70vh] overflow-auto rounded-md border border-border">
            <Table>
              <InventoryTableHeader onSort={handleSort} getSortIcon={getSortIcon} />
              <TableBody>
                {sortedData.map((item) => (
                  <InventoryTableRow
                    key={item.id}
                    item={item}
                    onEdit={onEditItem || handleEditItem}
                    onDelete={handleDeleteItem}
                    getCategoryColor={getCategoryColor}
                    getLocationDisplayName={getLocationDisplayName}
                  />
                ))}
              </TableBody>
            </Table>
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
