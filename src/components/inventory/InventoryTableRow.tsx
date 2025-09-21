
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { FileEdit, Trash2, AlertTriangle } from "lucide-react";
import { type InventoryItem } from "@/services/inventoryDataService";
import { LowStockAnalyzer } from "@/services/lowStockAnalyzer";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { ImageGallery } from "@/components/ui/image-gallery";

interface InventoryTableRowProps {
  item: InventoryItem;
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
  onView?: (item: InventoryItem) => void;
  getCategoryColor: (category: string) => string;
  getLocationDisplayName: (locationId: string) => string;
}

export const InventoryTableRow = ({ 
  item, 
  onEdit, 
  onDelete,
  onView,
  getCategoryColor, 
  getLocationDisplayName 
}: InventoryTableRowProps) => {
  // Use intelligent stock analysis
  const analysis = LowStockAnalyzer.analyzeItem(item);
  const isLowStock = analysis.isLowStock && !analysis.isOutOfStock;
  const isOutOfStock = analysis.isOutOfStock;

  return (
    <TableRow className="border-border hover:bg-muted/50 h-12">
      <TableCell className="font-mono text-sm text-foreground font-medium py-2">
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
      <TableCell className="py-2">
        <div className="flex items-center gap-2">
          <div 
            className="font-medium text-foreground cursor-pointer hover:text-primary transition-colors" 
            onClick={() => onView?.(item)}
          >
            {item.name || 'Unnamed Item'}
          </div>
          {item.description && (
            <InfoTooltip content={item.description} iconSize={12} />
          )}
        </div>
      </TableCell>
      <TableCell className="py-2">
        {item.images && item.images.length > 0 && (
          <div className="flex -space-x-1 cursor-pointer" onClick={() => onView?.(item)}>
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
      <TableCell className="font-mono text-sm text-foreground py-2">
        {item.partNumber || 'N/A'}
      </TableCell>
      <TableCell className="text-foreground py-2">
        {item.brand || 'N/A'}
      </TableCell>
      <TableCell className="py-2">
        <Badge className={getCategoryColor(item.category || 'Unknown')}>
          {item.category || 'Unknown'}
        </Badge>
      </TableCell>
      <TableCell className="py-2">
        <span className={`font-semibold ${
          isOutOfStock ? 'text-red-500' : 
          isLowStock ? 'text-yellow-600' : 
          'text-foreground'
        }`}>
          {item.quantity || 0}
        </span>
      </TableCell>
      <TableCell className="text-foreground py-2">
        <div className="font-medium">{getLocationDisplayName(item.location || '')}</div>
      </TableCell>
      <TableCell className="text-foreground py-2">
        {item.subLocation && (
          <div className="text-sm text-muted-foreground">{item.subLocation}</div>
        )}
      </TableCell>
      <TableCell className="py-2">
        <div className="flex gap-1">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onEdit(item)}
            className="text-muted-foreground hover:text-foreground hover:bg-accent/10 h-8 w-8 p-0"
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
  );
};
