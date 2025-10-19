import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { exportService } from "@/services/excel/exportService";
import { localChecklistService } from "@/services/localStorage/localChecklistService";
import * as XLSX from 'xlsx';

export const AuditDataExport = () => {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<Array<{ id: string; name: string; created_at: string }>>([]);
  const [selectedSession, setSelectedSession] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadAvailableSessions();
  }, []);

  const loadAvailableSessions = async () => {
    try {
      // Load sessions from checklist service
      const checklistSessions = await localChecklistService.getAllSessions();
      
      const sessionsList = checklistSessions.map(session => ({
        id: session.id,
        name: session.session_name,
        created_at: session.created_at
      }));
      
      setSessions(sessionsList);
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const handleExportAuditData = async () => {
    try {
      setIsLoading(true);
      const success = await exportService.exportAuditDataToExcel(
        selectedSession === "all" ? undefined : selectedSession
      );
      
      if (success) {
        toast({
          title: "Audit Data Export Complete",
          description: `Audit data${selectedSession === "all" ? "" : ` for ${selectedSession}`} has been exported to Excel.`,
        });
      }
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the Excel file.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportAuditData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsImporting(true);
      
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      
      let sessionsImported = 0;
      let itemsImported = 0;

      // Import Sessions sheet
      if (workbook.SheetNames.includes('Sessions')) {
        const sessionsSheet = workbook.Sheets['Sessions'];
        const sessionsData = XLSX.utils.sheet_to_json(sessionsSheet);
        
        for (const row of sessionsData as any[]) {
          await localChecklistService.importSession({
            id: row.session_id,
            session_name: row.session_name,
            status: row.status,
            started_at: row.started_at,
            completed_at: row.completed_at,
            total_items: row.total_items || 0,
            verified_items: row.verified_items || 0,
            items_with_discrepancies: row.items_with_discrepancies || 0,
            notes: row.notes
          });
          sessionsImported++;
        }
      }

      // Import Checklist Items sheet
      if (workbook.SheetNames.includes('Checklist Items')) {
        const itemsSheet = workbook.Sheets['Checklist Items'];
        const itemsData = XLSX.utils.sheet_to_json(itemsSheet);
        
        for (const row of itemsData as any[]) {
          await localChecklistService.importChecklistItem({
            id: row.item_id,
            session_id: row.session_id,
            inventory_item_id: row.inventory_item_id,
            location_id: row.location_id,
            location_name: row.location_name,
            system_quantity: row.system_quantity,
            physical_count: row.physical_count,
            discrepancy_amount: row.discrepancy_amount || 0,
            discrepancy_type: row.discrepancy_type || 'pending',
            is_verified: row.is_verified === 'Yes',
            verified_at: row.verified_at,
            verified_by: row.verified_by,
            confirmation_notes: row.confirmation_notes,
            discrepancy_reason: row.discrepancy_reason,
            requires_recount: row.requires_recount === 'Yes'
          });
          itemsImported++;
        }
      }

      toast({
        title: "Audit Data Imported Successfully",
        description: `Imported ${sessionsImported} session(s) and ${itemsImported} checklist item(s).`,
      });

      await loadAvailableSessions();
      
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Import Failed",
        description: "There was an error importing the audit data. Please check the file format.",
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <FileSpreadsheet className="h-5 w-5 text-accent" />
          Audit Data Import/Export
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Export or import audit data to backup and restore checklist sessions.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Select Session
          </label>
          <Select value={selectedSession} onValueChange={setSelectedSession}>
            <SelectTrigger className="bg-background border-border text-foreground">
              <SelectValue placeholder="Select a session" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="all" className="text-foreground">
                All Sessions
              </SelectItem>
              {sessions.map(session => (
                <SelectItem key={session.id} value={session.id} className="text-foreground">
                  {session.name} ({new Date(session.created_at).toLocaleDateString()})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {sessions.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No audit sessions found. Audit data is created during checklist sessions.
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={handleExportAuditData}
            disabled={isLoading}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            <Download className="mr-2 h-4 w-4" />
            {isLoading ? "Exporting..." : "Export"}
          </Button>
          
          <Button
            onClick={handleImportClick}
            disabled={isImporting}
            variant="outline"
            className="border-accent text-accent hover:bg-accent/10"
          >
            <Upload className="mr-2 h-4 w-4" />
            {isImporting ? "Importing..." : "Import"}
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleImportAuditData}
          className="hidden"
        />

        <div className="mt-4 p-4 bg-muted/50 rounded-lg border border-border">
          <h4 className="text-sm font-medium text-foreground mb-2">Import/Export Details</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Export: Creates backup of sessions and checklist items</li>
            <li>• Import: Restores audit data from previous exports</li>
            <li>• Multi-sheet Excel format for easy analysis</li>
            <li>• Use to recover data or transfer between devices</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
