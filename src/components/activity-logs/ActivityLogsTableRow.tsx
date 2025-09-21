import { Badge } from "@/components/ui/badge";
import { LogIn, LogOut, Plus, Edit, Trash2, FileSpreadsheet, AlertTriangle } from "lucide-react";
import { type InventoryLogEntry } from "@/services/inventoryLogService";

interface ActivityLogsTableRowProps {
  log: InventoryLogEntry;
}

export const ActivityLogsTableRow = ({ log }: ActivityLogsTableRowProps) => {
  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'check-in':
        return <LogIn className="h-3 w-3 mr-1" />;
      case 'check-out':
        return <LogOut className="h-3 w-3 mr-1" />;
      case 'add':
        return <Plus className="h-3 w-3 mr-1" />;
      case 'update':
        return <Edit className="h-3 w-3 mr-1" />;
      case 'delete':
        return <Trash2 className="h-3 w-3 mr-1" />;
      case 'import':
        return <FileSpreadsheet className="h-3 w-3 mr-1" />;
      default:
        return null;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'check-in':
      case 'add':
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case 'check-out':
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case 'update':
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case 'delete':
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case 'import':
        return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      default:
        return "bg-muted/20 text-muted-foreground border-muted/30";
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'check-in':
        return 'Check In';
      case 'check-out':
        return 'Check Out';
      case 'add':
        return 'Added';
      case 'update':
        return 'Updated';
      case 'delete':
        return 'Deleted';
      case 'import':
        return 'Imported';
      default:
        return action;
    }
  };

  const { date, time } = formatDateTime(log.timestamp);
  const showAlert = log.quantity === 0 && (log.action === 'check-out' || log.action === 'delete');

  return (
    <tr className="border-b border-border hover:bg-muted/50 transition-colors">
      <td className="p-3 align-top w-[110px]">
        <div className="font-mono text-xs">
          <div className="font-medium text-foreground">{date}</div>
          <div className="text-muted-foreground">{time}</div>
        </div>
      </td>
      <td className="p-3 align-top w-[100px]">
        <Badge className={`${getActionColor(log.action)} text-xs whitespace-nowrap`}>
          {getActionIcon(log.action)}
          {getActionLabel(log.action)}
        </Badge>
      </td>
      <td className="p-3 align-top w-[200px]">
        <div className="flex items-start gap-2">
          <div className="font-medium text-foreground break-words min-w-0">{log.itemName}</div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {showAlert && (
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            )}
            {log.isLoan && (
              <Badge variant="outline" className="text-xs">Loan</Badge>
            )}
          </div>
        </div>
      </td>
      <td className="p-3 align-top w-[80px]">
        <div className="font-mono text-sm text-foreground break-all">{log.itemId || 'N/A'}</div>
      </td>
      <td className="p-3 align-top w-[80px]">
        <div className={`font-semibold ${
          log.quantity === 0 && (log.action === 'check-out' || log.action === 'delete') 
            ? 'text-red-500' 
            : log.action === 'check-in' || log.action === 'add'
              ? 'text-green-600'
              : 'text-foreground'
        }`}>
          {log.quantity}
        </div>
      </td>
      <td className="p-3 align-top w-[80px]">
        <div className="text-foreground break-words">{log.user}</div>
      </td>
      <td className="p-3 align-top w-[100px]">
        <div className="text-foreground break-words">{log.location || 'Unknown'}</div>
      </td>
      <td className="p-3 align-top w-[100px]">
        <div className="text-sm text-muted-foreground break-words">{log.subLocation || '-'}</div>
      </td>
      <td className="p-3 align-top min-w-[250px]">
        <div className="text-sm text-muted-foreground break-words leading-relaxed">
          {log.reason}
        </div>
      </td>
    </tr>
  );
};