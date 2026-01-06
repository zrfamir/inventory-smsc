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
import { AutoSaveSettings } from "./AutoSaveSettings";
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
        const result = await excelService.exportAllDataWithPicker(currentData);
        if (result && result.success) {
          toast({
            title: "Export Complete",
            description: `Saved to: ${result.filePath}`,
          });
        } else if (result && (result as any).cancelled) {
          // User cancelled, no toast needed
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
        const result = await excelService.exportToExcelWithPicker(currentData);
        if (result && result.success) {
          toast({
            title: "Export Complete",
            description: `Saved to: ${result.filePath}`,
          });
        } else if (result && (result as any).cancelled) {
          // User cancelled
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
        const result = await excelService.exportLogsToExcelWithPicker();
        if (result && result.success) {
          toast({
            title: "Export Complete",
            description: `Saved to: ${result.filePath}`,
          });
        } else if (result && (result as any).cancelled) {
          // User cancelled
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
      const result = await excelService.exportAuditDataWithPicker(
        selectedSession === "all" ? undefined : selectedSession
      );
      
      if (result && result.success) {
        toast({
          title: "Audit Export Complete",
          description: `Saved to: ${result.filePath}`,
        });
      } else if (result && (result as any).cancelled) {
        // User cancelled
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
    <div className="space-y-5 max-w-4xl animate-fade-in">
      {/* Desktop Indicator */}
      {isDesktop() && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/20">
          <Monitor className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Desktop Mode</span>
          <span className="text-xs text-muted-foreground">• Enhanced file dialogs</span>
        </div>
      )}

      {/* Inventory Section */}
      <Card className="overflow-hidden hover-scale">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <FileSpreadsheet className="h-5 w-5 text-accent" />
            </div>
            <div>
              <CardTitle className="text-lg">Inventory Data</CardTitle>
              <CardDescription className="text-sm mt-0.5">
                Import from Excel/CSV or export your inventory
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          {/* Import Section */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Upload className="h-3.5 w-3.5 text-muted-foreground" />
              Import
            </div>
            <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-accent/50 hover:bg-accent/5 transition-all cursor-pointer group">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleExcelImport}
                className="hidden"
                id="excelImport"
              />
              <label htmlFor="excelImport" className="cursor-pointer block">
                <div className="flex flex-col items-center gap-2">
                  <div className="p-2.5 rounded-full bg-muted group-hover:bg-accent/10 transition-colors">
                    <Upload className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Choose file to import</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Excel or CSV files</p>
                  </div>
                </div>
              </label>
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <span className="text-accent">✓</span> Auto-detects and updates existing items
            </p>
          </div>

          <Separator />

          {/* Export Section */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Download className="h-3.5 w-3.5 text-muted-foreground" />
              Export
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <Button 
                onClick={handleCompleteExport}
                className="h-auto py-3 flex-col gap-1.5 text-sm"
                size="sm"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <div className="font-medium">Everything</div>
                <div className="text-xs opacity-70">Full backup</div>
              </Button>
              
              <Button 
                onClick={handleInventoryOnlyExport}
                variant="outline"
                className="h-auto py-3 flex-col gap-1.5 text-sm"
                size="sm"
              >
                <FileDown className="h-4 w-4" />
                <div className="font-medium">Items Only</div>
                <div className="text-xs opacity-70">Just inventory</div>
              </Button>
              
              <Button 
                onClick={handleLogsExport}
                variant="outline"
                className="h-auto py-3 flex-col gap-1.5 text-sm"
                size="sm"
              >
                <Activity className="h-4 w-4" />
                <div className="font-medium">Logs</div>
                <div className="text-xs opacity-70">Activity history</div>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Section */}
      <Card className="overflow-hidden hover-scale">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <ClipboardCheck className="h-5 w-5 text-accent" />
            </div>
            <div>
              <CardTitle className="text-lg">Audit Sessions</CardTitle>
              <CardDescription className="text-sm mt-0.5">
                Backup or restore audit data
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-2">
          {sessions.length > 0 ? (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Session</label>
                <Select value={selectedSession} onValueChange={setSelectedSession}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sessions</SelectItem>
                    {sessions.map(session => (
                      <SelectItem key={session.id} value={session.id}>
                        {session.name} • {new Date(session.created_at).toLocaleDateString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <Button
                  onClick={handleExportAuditData}
                  disabled={isLoading}
                  size="sm"
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  {isLoading ? "Exporting..." : "Export"}
                </Button>
                
                <Button
                  onClick={handleImportAuditClick}
                  disabled={isImporting}
                  variant="outline"
                  size="sm"
                >
                  <Upload className="h-3.5 w-3.5 mr-1.5" />
                  {isImporting ? "Importing..." : "Import"}
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-6 px-4 rounded-lg bg-muted/30">
              <ClipboardCheck className="h-7 w-7 mx-auto mb-2 text-muted-foreground opacity-50" />
              <p className="text-xs text-muted-foreground">
                No audit sessions. Create one in Checklist.
              </p>
            </div>
          )}
          
          <input
            ref={auditFileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImportAuditData}
            className="hidden"
          />
        </CardContent>
      </Card>

      {/* Images Section */}
      <Card className="overflow-hidden hover-scale">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <ImageIcon className="h-5 w-5 text-accent" />
            </div>
            <div>
              <CardTitle className="text-lg">Product Images</CardTitle>
              <CardDescription className="text-sm mt-0.5">
                Bulk export or import images (ZIP)
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              onClick={handleImageExport}
              size="sm"
            >
              <Archive className="h-3.5 w-3.5 mr-1.5" />
              Export All
            </Button>
            
            <div>
              <input
                type="file"
                accept=".zip"
                onChange={handleImageImport}
                className="hidden"
                id="imageImport"
              />
              <label htmlFor="imageImport" className="block">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  asChild
                >
                  <span>
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Import ZIP
                  </span>
                </Button>
              </label>
            </div>
          </div>
          
          <p className="text-xs text-muted-foreground">
            Images are linked by item ID
          </p>
        </CardContent>
      </Card>

      {/* Auto-Save Section */}
      <AutoSaveSettings />
    </div>
  );
};