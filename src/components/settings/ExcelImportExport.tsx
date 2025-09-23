import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { FileSpreadsheet, Upload, Download, FileDown, Activity, Monitor, FolderOpen, ChevronDown, ChevronUp, Info, ImageIcon, Archive } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { excelService } from "@/services/excelService";
import { inventoryDataService } from "@/services/inventoryDataService";
import { categoryService, brandService, inventoryLogService } from "@/services";
import { electronExportService } from "@/services/desktop/electronExportService";
import { imageExportService } from "@/services/imageExportService";

export const ExcelImportExport = () => {
  const { toast } = useToast();
  const [expandedSections, setExpandedSections] = useState({
    export: false,
    import: false,
    images: false
  });

  const toggleSection = (section: 'export' | 'import' | 'images') => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Check if running in Electron desktop app
  const isDesktop = () => {
    return !!(window && (window as any).process && (window as any).process.type);
  };

  const handleExcelImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      toast({
        title: "Intelligent Import Started",
        description: `Processing ${file.name} with smart duplicate detection...`,
      });
      
      const data = await excelService.importFromExcel(file);
      console.log("Parsed Excel data:", data);
      
      if (data.length === 0) {
        toast({
          title: "No Data Found",
          description: "The file doesn't contain any valid inventory data.",
          variant: "destructive"
        });
        return;
      }

      // Import using intelligent import service
      const { intelligentImportService } = await import("@/services/excel/intelligentImportService");
      const result = await intelligentImportService.importWithIntelligentMerge(data);
      
      // Show detailed results
      if (result.errors.length > 0) {
        console.error('Import errors:', result.errors);
        toast({
          title: "Import Completed with Issues",
          description: `${result.summary}. Check console for error details.`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Import Successful",
          description: result.summary,
        });
      }
      
      // Clear the input
      event.target.value = '';
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "There was an error processing the file. Please check the format.",
        variant: "destructive"
      });
    }
  };

  const handleCompleteExport = async () => {
    try {
      await inventoryDataService.ensureInitialized();
      const currentData = inventoryDataService.getAllItems().map(item => ({
        itemId: item.itemId,
        name: item.name,
        partNumber: item.partNumber,
        category: item.category,
        description: item.description,
        brand: item.brand,
        location: item.location,
        subLocation: item.subLocation,
        quantity: item.quantity
      }));

      if (isDesktop()) {
        // Desktop: Use native file save dialog
        const result = await electronExportService.exportWithSaveDialog(currentData, 'complete');
        if (result && result.success) {
          toast({
            title: "Export Successful",
            description: `Complete data exported to: ${result.filePath}`,
          });
        }
      } else {
        // Web: Traditional download
        const success = excelService.exportAllDataToExcel(currentData);
        if (success) {
          toast({
            title: "Export Complete",
            description: "Multi-sheet Excel file with complete system data has been downloaded.",
          });
        }
      }
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the Excel file.",
        variant: "destructive"
      });
    }
  };

  const handleAutoSaveToDocuments = async () => {
    try {
      await inventoryDataService.ensureInitialized();
      const currentData = inventoryDataService.getAllItems().map(item => ({
        itemId: item.itemId,
        name: item.name,
        partNumber: item.partNumber,
        category: item.category,
        description: item.description,
        brand: item.brand,
        location: item.location,
        subLocation: item.subLocation,
        quantity: item.quantity
      }));

      const result = await electronExportService.autoSaveToDocuments(currentData, 'complete');
      if (result && result.success) {
        toast({
          title: "Auto-Save Successful",
          description: `Complete data saved to Documents/InventoryManager folder`,
        });
      }
    } catch (error) {
      console.error("Auto-save error:", error);
      toast({
        title: "Auto-Save Failed",
        description: "There was an error saving the file.",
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
        if (result && result.success) {
          toast({
            title: "Inventory Export Successful",
            description: `Inventory data exported to: ${result.filePath}`,
          });
        }
      } else {
        const success = excelService.exportToExcel(currentData);
        if (success) {
          toast({
            title: "Inventory Export Complete",
            description: "Inventory data has been exported to Excel.",
          });
        }
      }
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the Excel file.",
        variant: "destructive"
      });
    }
  };

  const handleLogsExport = async () => {
    try {
      const logs = inventoryLogService.getAllLogs();
      
      if (isDesktop()) {
        const result = await electronExportService.exportWithSaveDialog(logs, 'logs');
        if (result && result.success) {
          toast({
            title: "Logs Export Successful",
            description: `Activity logs exported to: ${result.filePath}`,
          });
        }
      } else {
        const success = excelService.exportLogsToExcel();
        if (success) {
          toast({
            title: "Logs Export Complete",
            description: "Activity logs have been exported to Excel.",
          });
        }
      }
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the Excel file.",
        variant: "destructive"
      });
    }
  };

  const handleImageExport = async () => {
    try {
      await imageExportService.exportAllImages();
      toast({
        title: "Images Export Complete",
        description: "All item images have been exported as a ZIP file.",
      });
    } catch (error) {
      console.error("Image export error:", error);
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "There was an error exporting the images.",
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
        title: "Image Import Started",
        description: `Processing ${file.name}...`,
      });

      const result = await imageExportService.importImages(file);
      
      if (result.errors.length > 0) {
        console.warn('Import warnings:', result.errors);
        toast({
          title: "Images Imported with Issues",
          description: `${result.success} images imported successfully. ${result.errors.length} had issues.`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Images Import Successful",
          description: `${result.success} images imported successfully.`,
        });
      }

      // Clear the input
      event.target.value = '';
    } catch (error) {
      console.error("Image import error:", error);
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "There was an error processing the image file.",
        variant: "destructive"
      });
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileSpreadsheet className="h-5 w-5 text-accent" />
          <span>Excel Import/Export</span>
        </CardTitle>
        <CardDescription>
          Import/export inventory data with organized multi-sheet Excel files
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Desktop App Indicator */}
        {isDesktop() && (
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <Monitor className="h-4 w-4 text-primary" />
              <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
                Desktop App
              </Badge>
              <span className="text-sm text-foreground">Enhanced file management available</span>
            </div>
          </div>
        )}

        {/* Import Section */}
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-foreground mb-2 flex items-center">
              <Upload className="h-4 w-4 mr-2" />
              Import from Excel
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              Upload Excel files (.xlsx, .xls) or CSV files. Smart import detects existing records and updates them instead of creating duplicates.
            </p>
          </div>
        </div>
        <Separator className="bg-border" />
        
        {/* Export Section */}
        <div className="space-y-4">
          <Collapsible open={expandedSections.export} onOpenChange={() => toggleSection('export')}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between p-0 h-auto text-left hover:bg-transparent"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Download className="h-4 w-4" />
                    <span className="font-medium text-foreground">Export Structure</span>
                    {expandedSections.export ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  {!expandedSections.export && (
                    <p className="text-sm text-muted-foreground">
                      Export inventory data with organized multi-sheet Excel files
                    </p>
                  )}
                </div>
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent className="space-y-4 pt-4">
              <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                <h5 className="font-medium text-foreground">Complete Export Structure (5 Sheets)</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <strong>Inventory:</strong> All item data with quantities and locations</li>
                  <li>• <strong>Activity Logs:</strong> Complete transaction history</li>
                  <li>• <strong>Brands:</strong> All brand data for reference</li>
                  <li>• <strong>Categories:</strong> Category organization structure</li>
                  <li>• <strong>Locations:</strong> Location hierarchy and sub-locations</li>
                </ul>
                {isDesktop() && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-sm text-muted-foreground">
                      <strong>Desktop App Benefits:</strong> Native file dialogs, direct PC saving, Documents auto-save, keyboard shortcuts (Ctrl+E)
                    </p>
                  </div>
                )}
              </div>
              
              <div className="grid gap-4 md:grid-cols-3">
                <Button 
                  onClick={handleCompleteExport}
                  className="flex flex-col items-center space-y-2 h-auto py-4 bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  <FileSpreadsheet className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Complete Export</div>
                    <div className="text-xs opacity-80">
                      {isDesktop() ? "Choose save location" : "Download to browser"}
                    </div>
                  </div>
                </Button>
                
                <Button 
                  onClick={handleInventoryOnlyExport}
                  variant="outline"
                  className="flex flex-col items-center space-y-2 h-auto py-4"
                >
                  <FileDown className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Inventory Only</div>
                    <div className="text-xs opacity-80">
                      {isDesktop() ? "Choose save location" : "Download to browser"}
                    </div>
                  </div>
                </Button>
                
                <Button 
                  onClick={handleLogsExport}
                  variant="outline"
                  className="flex flex-col items-center space-y-2 h-auto py-4"
                >
                  <Activity className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Activity Logs</div>
                    <div className="text-xs opacity-80">
                      {isDesktop() ? "Choose save location" : "Download to browser"}
                    </div>
                  </div>
                </Button>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
        
        <Separator className="bg-border" />
        
        {/* Import Section */}
        <div className="space-y-4">
          <Collapsible open={expandedSections.import} onOpenChange={() => toggleSection('import')}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between p-0 h-auto text-left hover:bg-transparent"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Upload className="h-4 w-4" />
                    <span className="font-medium text-foreground">Smart Import Features</span>
                    {expandedSections.import ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  {!expandedSections.import && (
                    <p className="text-sm text-muted-foreground">
                      Intelligent import with duplicate detection and smart merging
                    </p>
                  )}
                </div>
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent className="space-y-4 pt-4">
              <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                <h5 className="font-medium text-foreground">Intelligent Duplicate Detection</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <strong>Primary Match:</strong> Item ID/SKU comparison</li>
                  <li>• <strong>Secondary Match:</strong> Part Number verification</li>
                  <li>• <strong>Fallback Match:</strong> Name + Location combination</li>
                </ul>
                
                <h5 className="font-medium text-foreground pt-2">Smart Merging Process</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Updates existing records instead of creating duplicates</li>
                  <li>• Preserves activity logs and transaction history</li>
                  <li>• Maintains data relationships and references</li>
                </ul>
                
                <h5 className="font-medium text-foreground pt-2">Supported Formats</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Multi-sheet Excel (.xlsx, .xls)</li>
                  <li>• Single sheet Excel and CSV files</li>
                  <li>• Automatic format detection and parsing</li>
                </ul>
              </div>
              
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-accent/50 transition-colors">
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleExcelImport}
                  className="hidden"
                  id="excelImport"
                />
                <label htmlFor="excelImport" className="cursor-pointer">
                  <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to select file or drag and drop
                  </p>
                </label>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
        
        <Separator className="bg-border" />
        
        {/* Image Management Section */}
        <div className="space-y-4">
          <Collapsible open={expandedSections.images} onOpenChange={() => toggleSection('images')}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between p-0 h-auto text-left hover:bg-transparent"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <ImageIcon className="h-4 w-4" />
                    <span className="font-medium text-foreground">Image Management</span>
                    {expandedSections.images ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  {!expandedSections.images && (
                    <p className="text-sm text-muted-foreground">
                      Export and import item images with automatic ID matching
                    </p>
                  )}
                </div>
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent className="space-y-4 pt-4">
              <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                <h5 className="font-medium text-foreground">Image Export Features</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Exports all item images as a compressed ZIP file</li>
                  <li>• Includes mapping file for automatic item association</li>
                  <li>• Preserves original image quality and formats</li>
                  <li>• Organizes images by item ID for easy identification</li>
                </ul>
                
                <h5 className="font-medium text-foreground pt-2">Image Import Process</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Accepts ZIP files containing item images</li>
                  <li>• Automatically matches images to items by filename or mapping</li>
                  <li>• Supports common image formats (JPG, PNG, GIF, WebP)</li>
                  <li>• Updates existing item images or adds new ones</li>
                </ul>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <Button 
                  onClick={handleImageExport}
                  variant="outline"
                  className="flex flex-col items-center space-y-2 h-auto py-4"
                >
                  <Archive className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Export Images</div>
                    <div className="text-xs opacity-80">Download as ZIP file</div>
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
            </CollapsibleContent>
          </Collapsible>
        </div>
        
      </CardContent>
    </Card>
  );
};
