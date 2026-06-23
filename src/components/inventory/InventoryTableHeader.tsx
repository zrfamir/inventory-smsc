
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { type SortField, type SortDirection } from "@/hooks/useTableSorting";

interface InventoryTableHeaderProps {
  onSort: (field: SortField) => void;
  getSortIcon: (field: SortField) => SortDirection | null;
  showActions?: boolean;
}

export const InventoryTableHeader = ({ onSort, getSortIcon, showActions = false }: InventoryTableHeaderProps) => {
  const getSortIconComponent = (field: SortField) => {
    const sortDirection = getSortIcon(field);
    if (sortDirection === 'asc') {
      return <ChevronUp className="h-4 w-4" />;
    } else if (sortDirection === 'desc') {
      return <ChevronDown className="h-4 w-4" />;
    }
    return <ChevronsUpDown className="h-4 w-4 opacity-50" />;
  };

  const SortableHeader = ({ field, children, className }: { field: SortField; children: React.ReactNode; className?: string }) => (
    <TableHead className={`text-muted-foreground font-medium bg-card/95 backdrop-blur-sm ${className ?? ''}`}>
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
        <SortableHeader field="itemId" className="w-[8%]">Item ID</SortableHeader>
        <SortableHeader field="name" className="w-[20%]">Name & Description</SortableHeader>
        <TableHead className="text-muted-foreground font-medium bg-card/95 backdrop-blur-sm w-[8%]">Images</TableHead>
        <SortableHeader field="partNumber" className="w-[12%]">Part Number</SortableHeader>
        <SortableHeader field="brand" className="w-[10%]">Brand</SortableHeader>
        <SortableHeader field="category" className="w-[10%]">Category</SortableHeader>
        <SortableHeader field="quantity" className="w-[7%]">Quantity</SortableHeader>
        <SortableHeader field="location" className="w-[9%]">Location</SortableHeader>
        <TableHead className="text-muted-foreground font-medium bg-card/95 backdrop-blur-sm w-[9%]">Sub-Location</TableHead>
        {showActions && (
          <TableHead className="text-muted-foreground font-medium bg-card/95 backdrop-blur-sm w-[7%]">Actions</TableHead>
        )}
      </TableRow>
    </TableHeader>
  );
};
