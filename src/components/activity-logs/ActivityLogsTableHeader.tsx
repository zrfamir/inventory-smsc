import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { type ActivityLogSortField, type SortDirection } from "@/hooks/useActivityLogsSorting";

interface ActivityLogsTableHeaderProps {
  onSort: (field: ActivityLogSortField) => void;
  getSortIcon: (field: ActivityLogSortField) => SortDirection | null;
}

export const ActivityLogsTableHeader = ({ onSort, getSortIcon }: ActivityLogsTableHeaderProps) => {
  const getSortIconComponent = (field: ActivityLogSortField) => {
    const sortDirection = getSortIcon(field);
    if (sortDirection === 'asc') {
      return <ChevronUp className="h-4 w-4" />;
    } else if (sortDirection === 'desc') {
      return <ChevronDown className="h-4 w-4" />;
    }
    return <ChevronsUpDown className="h-4 w-4 opacity-50" />;
  };

  const SortableHeader = ({ field, children, className = "" }: { 
    field: ActivityLogSortField; 
    children: React.ReactNode;
    className?: string;
  }) => (
    <th className={`h-12 px-4 text-left align-middle font-medium text-muted-foreground sticky top-0 z-30 bg-card border-b border-border shadow-md ${className}`}>
      <Button
        variant="ghost"
        size="sm"
        className="h-auto p-0 font-medium text-muted-foreground hover:text-foreground justify-start"
        onClick={() => onSort(field)}
      >
        {children}
        {getSortIconComponent(field)}
      </Button>
    </th>
  );

  const StaticHeader = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <th className={`h-12 px-4 text-left align-middle font-medium text-muted-foreground sticky top-0 z-30 bg-card border-b border-border shadow-md ${className}`}>
      {children}
    </th>
  );

  return (
    <thead className="[&_tr]:border-b">
      <tr className="border-border hover:bg-transparent">
        <SortableHeader field="timestamp" className="w-[110px]">Date & Time</SortableHeader>
        <SortableHeader field="action" className="w-[100px]">Action</SortableHeader>
        <SortableHeader field="itemName" className="w-[200px]">Item Name</SortableHeader>
        <SortableHeader field="itemId" className="w-[80px]">Item ID</SortableHeader>
        <SortableHeader field="quantity" className="w-[80px]">Quantity</SortableHeader>
        <SortableHeader field="user" className="w-[80px]">User</SortableHeader>
        <SortableHeader field="location" className="w-[100px]">Location</SortableHeader>
        <StaticHeader className="w-[100px]">Sub-Location</StaticHeader>
        <StaticHeader className="w-auto min-w-[250px]">Reason</StaticHeader>
      </tr>
    </thead>
  );
};