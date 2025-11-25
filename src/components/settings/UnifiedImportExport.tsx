import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Upload, Download, FileSpreadsheet, FileDown, Activity, 
  Monitor, Archive, Image as ImageIcon, ClipboardCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService } from "@/services/inventoryDataService";
import { excelService } from "@/services/excelService";
import { electronExportService } from "@/services/desktop/electronExportService";
import { imageExportService } from "@/services/imageExportService";
import { intelligentImportService } from "@/services/excel/intelligentImportService";
import { inventoryLogService } from "@/services/inventoryLogService";
import { localChecklistService } from "@/services/localStorage/localChecklistService";
import * as XLSX from 'xlsx';

export const UnifiedImportExport = () => {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<Array<{ id: string; name: string; created_at: string }>>([]);
  const [selectedSession, setSelectedSession] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const auditFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadAvailableSessions();
  }, []);

  const loadAvailableSessions = async () => {
    try {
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

  const isDesktop = () => {
    return !!(window && (window as any).process && (window as any).process.type);
  };

  // ============= INVENTORY IMPORT/EXPORT =============

  const handleExcelImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      toast({
        title: "Import Started",
        description: `Processing ${file.name} with intelligent duplicate detection...`,
      });
      
      const data = await excelService.importFromExcel(file);
      
      if (data.length === 0) {
        toast({
          title: "No Data Found",
          description: "The file doesn't contain any valid inventory data.",
          variant: "destructive"
        });
        return;
      }

      const result = await intelligentImportService.importWithIntelligentMerge(data);
      
      if (result.errors.length > 0) {
        toast({
          title: "Import Completed with Issues",
          description: `${result.summary}. Check console for details.`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Import Successful",
          description: result.summary,
        });
      }
      
      event.target.value = '';
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Error processing file.",
        variant: "destructive"
      });
    }
  };

  const handleCompleteExport = async () => {
    try {
      await inventoryDataService.ensureInitialized();
      const currentData = inventoryDataService.getAllItems();

      if (isDesktop()) {
        const result = await electronExportService.exportWithSaveDialog(currentData, 'complete');
        if (result && typeof result === 'object' && result.success) {
          toast({
            title: "Export Successful",
            description: `Data exported to: ${result.filePath}`,
          });
        }
      } else {
        const success = await excelService.exportAllDataToExcel(currentData);
        if (success) {
          toast({
            title: "Export Complete",
            description: "Multi-sheet Excel file downloaded successfully.",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Error generating Excel file.",
        variant: "destructive"
      });
    }
  };

  const handleInventoryOnlyExport = async () => {
    try {
      await inventoryDataService.ensureInitialized();
      const currentData = inventoryDataService.getAllItems();
      
      if (isDesktop()) {
        const result = await electronExportService.exportWithSaveDialog(currentData, 'inventory');
        if (result && typeof result === 'object' && result.success) {
          toast({
            title: "Export Successful",
            description: `Inventory exported to: ${result.filePath}`,
          });
        }
      } else {
        const success = await excelService.exportToExcel(currentData);
        if (success) {
          toast({
            title: "Export Complete",
            description: "Inventory data exported successfully.",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Error generating Excel file.",
        variant: "destructive"
      });
    }
  };

  const handleLogsExport = async () => {
    try {
      const logs = inventoryLogService.getAllLogs();
      
      if (isDesktop()) {
        const result = await electronExportService.exportWithSaveDialog(logs, 'logs');
        if (result && typeof result === 'object' && result.success) {
          toast({
            title: "Export Successful",
            description: `Logs exported to: ${result.filePath}`,
          });
        }
      } else {
        const success = await excelService.exportLogsToExcel();
        if (success) {
          toast({
            title: "Export Complete",
            description: "Activity logs exported successfully.",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Error generating Excel file.",
        variant: "destructive"
      });
    }
  };

  // ============= AUDIT DATA IMPORT/EXPORT =============

  const handleExportAuditData = async () => {
    try {
      setIsLoading(true);
      const success = await excelService.exportAuditDataToExcel(
        selectedSession === "all" ? undefined : selectedSession
      );
      
      if (success) {
        toast({
          title: "Audit Export Complete",
          description: `Audit data${selectedSession === "all" ? "" : ` for ${selectedSession}`} exported successfully.`,
        });
      }
    } catch (error) {
      console.error("Failed to export audit data:", error);
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "Failed to export audit data. Please ensure you have audit sessions with data.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportAuditClick = () => {
    auditFileInputRef.current?.click();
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
        title: "Import Successful",
        description: `Imported ${sessionsImported} session(s) and ${itemsImported} item(s).`,
      });

      await loadAvailableSessions();
      
    } catch (error) {
      toast({
        title: "Import Failed",
        description: "Error importing audit data. Check file format.",
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
      if (auditFileInputRef.current) {
        auditFileInputRef.current.value = '';
      }
    }
  };

  // ============= IMAGE IMPORT/EXPORT =============

  const handleImageExport = async () => {
    try {
      await imageExportService.exportAllImages();
      toast({
        title: "Export Complete",
        description: "All images exported as ZIP file.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "Error exporting images.",
        variant: "destructive"
      });
    }
  };

  const handleImageImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.zip')) {
      toast({
        title: "Invalid File",
        description: "Please select a ZIP file containing images.",
        variant: "destructive"
      });
      return;
    }

    try {
      toast({
        title: "Import Started",
        description: `Processing ${file.name}...`,
      });

      const result = await imageExportService.importImages(file);
      
      if (result.errors.length > 0) {
        toast({
          title: "Import Completed with Issues",
          description: `${result.success} images imported. ${result.errors.length} had issues.`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Import Successful",
          description: `${result.success} images imported successfully.`,
        });
      }

      event.target.value = '';
    } catch (error) {
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Error processing image file.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Desktop Indicator */}
      {isDesktop() && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Monitor className="h-4 w-4 text-primary" />
            <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
              Desktop Mode
            </Badge>
            <span className="text-sm text-foreground">Enhanced file management available</span>
          </div>
        </div>
      )}

      {/* Inventory Data Section */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <FileSpreadsheet className="h-5 w-5 text-accent" />
            Inventory Data
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Import and export inventory data with multi-sheet Excel files
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Import */}
          <div className="space-y-3">
            <h4 className="font-medium text-foreground flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Import Inventory
            </h4>
            <p className="text-sm text-muted-foreground">
              Upload Excel (.xlsx, .xls) or CSV files. Smart import automatically detects and updates existing records.
            </p>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-accent/50 transition-colors">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleExcelImport}
                className="hidden"
                id="excelImport"
              />
              <label htmlFor="excelImport" className="cursor-pointer">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">Click to select file</p>
                <p className="text-xs text-muted-foreground mt-1">Supports .xlsx, .xls, .csv</p>
              </label>
            </div>
          </div>
          
          <Separator className="bg-border" />
          
          {/* Export */}
          <div className="space-y-3">
            <h4 className="font-medium text-foreground flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export Options
            </h4>
            <div className="grid gap-3 md:grid-cols-3">
              <Button 
                onClick={handleCompleteExport}
                className="flex flex-col items-center gap-2 h-auto py-4 bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <FileSpreadsheet className="h-6 w-6" />
                <div className="text-center">
                  <div className="font-medium">Complete Export</div>
                  <div className="text-xs opacity-80">All data + logs</div>
                </div>
              </Button>
              
              <Button 
                onClick={handleInventoryOnlyExport}
                variant="outline"
                className="flex flex-col items-center gap-2 h-auto py-4"
              >
                <FileDown className="h-6 w-6" />
                <div className="text-center">
                  <div className="font-medium">Inventory Only</div>
                  <div className="text-xs opacity-80">Items only</div>
                </div>
              </Button>
              
              <Button 
                onClick={handleLogsExport}
                variant="outline"
                className="flex flex-col items-center gap-2 h-auto py-4"
              >
                <Activity className="h-6 w-6" />
                <div className="text-center">
                  <div className="font-medium">Activity Logs</div>
                  <div className="text-xs opacity-80">Logs only</div>
                </div>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Data Section */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <ClipboardCheck className="h-5 w-5 text-accent" />
            Audit Data
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Export and import audit session data for backup and restore
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Session Selector */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Select Session</label>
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
                No audit sessions found. Create a checklist session first.
              </p>
            )}
          </div>

          {/* Export/Import Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={handleExportAuditData}
              disabled={isLoading || sessions.length === 0}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Download className="mr-2 h-4 w-4" />
              {isLoading ? "Exporting..." : "Export"}
            </Button>
            
            <Button
              onClick={handleImportAuditClick}
              disabled={isImporting}
              variant="outline"
              className="border-accent text-accent hover:bg-accent/10"
            >
              <Upload className="mr-2 h-4 w-4" />
              {isImporting ? "Importing..." : "Import"}
            </Button>
          </div>

          <input
            ref={auditFileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImportAuditData}
            className="hidden"
          />

          <div className="p-3 bg-muted/50 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground">
              • Export creates backup of sessions and checklist items<br />
              • Import restores audit data from previous exports<br />
              • Use to recover data or transfer between devices
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Image Management Section */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <ImageIcon className="h-5 w-5 text-accent" />
            Image Management
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Export all item images as ZIP or import images from ZIP file
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <Button 
              onClick={handleImageExport}
              variant="outline"
              className="flex flex-col items-center gap-2 h-auto py-4"
            >
              <Archive className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Export Images</div>
                <div className="text-xs opacity-80">Download as ZIP</div>
              </div>
            </Button>
            
            <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-accent/50 transition-colors">
              <input
                type="file"
                accept=".zip"
                onChange={handleImageImport}
                className="hidden"
                id="imageImport"
              />
              <label htmlFor="imageImport" className="cursor-pointer">
                <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <div className="text-center">
                  <div className="font-medium text-sm">Import Images</div>
                  <div className="text-xs text-muted-foreground">Select ZIP file</div>
                </div>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};