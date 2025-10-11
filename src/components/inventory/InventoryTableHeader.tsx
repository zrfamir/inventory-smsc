
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { type SortField, type SortDirection } from "@/hooks/useTableSorting";

interface InventoryTableHeaderProps {
  onSort: (field: SortField) => void;
  getSortIcon: (field: SortField) => SortDirection | null;
}

export const InventoryTableHeader = ({ onSort, getSortIcon }: InventoryTableHeaderProps) => {
  const getSortIconComponent = (field: SortField) => {
    const sortDirection = getSortIcon(field);
    if (sortDirection === 'asc') {
      return <ChevronUp className="h-4 w-4" />;
    } else if (sortDirection === 'desc') {
      return <ChevronDown className="h-4 w-4" />;
    }
    return <ChevronsUpDown className="h-4 w-4 opacity-50" />;
  };

  const SortableHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <TableHead className="text-muted-foreground font-medium bg-card/95 backdrop-blur-sm">
      <Button
        variant="ghost"
        size="sm"
        className="h-auto p-0 font-medium text-muted-foreground hover:text-foreground justify-start"
        onClick={() => onSort(field)}
      >
        {children}
        {getSortIconComponent(field)}
      </Button>
    </TableHead>
  );

  return (
    <TableHeader className="sticky top-0 z-[5] bg-card/95 backdrop-blur-sm border-b border-border shadow-lg">
      <TableRow className="border-border hover:bg-transparent">
        <SortableHeader field="itemId">Item ID</SortableHeader>
        <SortableHeader field="name">Name & Description</SortableHeader>
        <TableHead className="text-muted-foreground font-medium bg-card/95 backdrop-blur-sm">Images</TableHead>
        <SortableHeader field="partNumber">Part Number</SortableHeader>
        <SortableHeader field="brand">Brand</SortableHeader>
        <SortableHeader field="category">Category</SortableHeader>
        <SortableHeader field="quantity">Quantity</SortableHeader>
        <SortableHeader field="location">Location</SortableHeader>
        <TableHead className="text-muted-foreground font-medium bg-card/95 backdrop-blur-sm">Sub-Location</TableHead>
        <TableHead className="text-muted-foreground font-medium bg-card/95 backdrop-blur-sm">Unit Price</TableHead>
        <TableHead className="text-muted-foreground font-medium bg-card/95 backdrop-blur-sm">Total Value</TableHead>
      </TableRow>
    </TableHeader>
  );
};
