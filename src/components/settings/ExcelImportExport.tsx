import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { FileSpreadsheet, Upload, Download, FileDown, Activity, Monitor, ImageIcon, Archive, HelpCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { excelService } from "@/services/excelService";
import { inventoryDataService } from "@/services/inventoryDataService";
import { categoryService, brandService, inventoryLogService } from "@/services";
import { electronExportService } from "@/services/desktop/electronExportService";
import { imageExportService } from "@/services/imageExportService";

type DescriptionSection = 'import' | 'export' | 'images' | 'complete' | 'inventory' | 'logs' | null;

export const ExcelImportExport = () => {
  const { toast } = useToast();
  const [activeDescription, setActiveDescription] = useState<DescriptionSection>(null);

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
        const success = await excelService.exportAllDataToExcel(currentData);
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
        const success = await excelService.exportToExcel(currentData);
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
        const success = await excelService.exportLogsToExcel();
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

  const getDescriptionContent = () => {
    switch (activeDescription) {
      case 'import':
        return {
          title: "Smart Import Features",
          content: (
            <div className="space-y-4">
              <div>
                <h5 className="font-medium text-sm mb-2">Intelligent Duplicate Detection</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Primary: Item ID/SKU match</li>
                  <li>• Secondary: Part Number match</li>
                  <li>• Fallback: Name + Location match</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium text-sm mb-2">Smart Merging</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Updates existing records instead of duplicating</li>
                  <li>• Preserves activity logs</li>
                  <li>• Maintains data relationships</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium text-sm mb-2">Supported Formats</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Multi-sheet Excel (.xlsx, .xls)</li>
                  <li>• Single sheet/CSV</li>
                  <li>• Auto-format detection</li>
                </ul>
              </div>
            </div>
          )
        };
      case 'complete':
        return {
          title: "Complete Export Structure",
          content: (
            <div className="space-y-4">
              <div>
                <h5 className="font-medium text-sm mb-2">5 Excel Sheets Included</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Inventory (main data)</li>
                  <li>• Activity Logs (all transactions)</li>
                  <li>• Brands (organized list)</li>
                  <li>• Categories (structured data)</li>
                  <li>• Locations (all locations)</li>
                </ul>
              </div>
              {isDesktop() && (
                <div>
                  <h5 className="font-medium text-sm mb-2">Desktop App Benefits</h5>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Native file dialogs</li>
                    <li>• Direct PC saving</li>
                    <li>• Documents auto-save</li>
                    <li>• Keyboard shortcuts (Ctrl+E)</li>
                  </ul>
                </div>
              )}
              <div>
                <h5 className="font-medium text-sm mb-2">Benefits</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Organized data structure</li>
                  <li>• Easy filtering & analysis</li>
                  <li>• Professional formatting</li>
                </ul>
              </div>
            </div>
          )
        };
      case 'inventory':
        return {
          title: "Inventory Only Export",
          content: (
            <div className="space-y-4">
              <div>
                <h5 className="font-medium text-sm mb-2">What's Included</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Item ID and names</li>
                  <li>• Part numbers</li>
                  <li>• Categories and brands</li>
                  <li>• Locations and sub-locations</li>
                  <li>• Current quantities</li>
                  <li>• Item descriptions</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium text-sm mb-2">Best For</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Quick inventory reports</li>
                  <li>• Sharing with stakeholders</li>
                  <li>• External system imports</li>
                </ul>
              </div>
            </div>
          )
        };
      case 'logs':
        return {
          title: "Activity Logs Export",
          content: (
            <div className="space-y-4">
              <div>
                <h5 className="font-medium text-sm mb-2">Log Data Included</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Check-in/Check-out records</li>
                  <li>• Quantity changes</li>
                  <li>• User actions</li>
                  <li>• Timestamps</li>
                  <li>• Location transfers</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium text-sm mb-2">Use Cases</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Audit trails</li>
                  <li>• Usage analysis</li>
                  <li>• Compliance reporting</li>
                  <li>• Historical tracking</li>
                </ul>
              </div>
            </div>
          )
        };
      case 'images':
        return {
          title: "Image Management",
          content: (
            <div className="space-y-4">
              <div>
                <h5 className="font-medium text-sm mb-2">Export Features</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Creates ZIP file with all item images</li>
                  <li>• Includes mapping file for reference</li>
                  <li>• Preserves image quality</li>
                  <li>• Organized folder structure</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium text-sm mb-2">Import Features</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Accepts ZIP files</li>
                  <li>• Auto-matches images to items</li>
                  <li>• Uses filename pattern (ItemID_ImageNumber.extension)</li>
                  <li>• Supports JPG, PNG, GIF, WEBP</li>
                </ul>
              </div>
            </div>
          )
        };
      default:
        return {
          title: "Excel Import/Export Help",
          content: (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Hover over any section or button to see detailed information about that feature.
              </p>
              <div>
                <h5 className="font-medium text-sm mb-2">Quick Overview</h5>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Import: Smart duplicate detection and merging</li>
                  <li>• Export: Multiple formats for different needs</li>
                  <li>• Images: Comprehensive image management</li>
                  <li>• Desktop: Enhanced features in desktop app</li>
                </ul>
              </div>
            </div>
          )
        };
    }
  };

  return (
    <div className="flex gap-6">
      {/* Main Content */}
      <div className="flex-1">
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
            <div 
              className="space-y-4 p-4 rounded-lg border border-transparent hover:border-accent/30 hover:bg-accent/5 transition-all cursor-pointer"
              onMouseEnter={() => setActiveDescription('import')}
              onMouseLeave={() => setActiveDescription(null)}
            >
              <div>
                <h4 className="font-medium text-foreground mb-2 flex items-center">
                  <Upload className="h-4 w-4 mr-2" />
                  Import from Excel
                  <HelpCircle className="h-4 w-4 ml-2 text-muted-foreground" />
                </h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload Excel files (.xlsx, .xls) or CSV files. Smart import detects existing records and updates them instead of creating duplicates.
                </p>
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
              </div>
            </div>
            
            <Separator className="bg-border" />
            
            {/* Export Section */}
            <div 
              className="space-y-4 p-4 rounded-lg border border-transparent hover:border-accent/30 hover:bg-accent/5 transition-all"
              onMouseEnter={() => setActiveDescription('export')}
              onMouseLeave={() => setActiveDescription(null)}
            >
              <h4 className="font-medium text-foreground mb-2 flex items-center">
                <Download className="h-4 w-4 mr-2" />
                Export Options
                <HelpCircle className="h-4 w-4 ml-2 text-muted-foreground" />
              </h4>
              
              <div className="grid gap-4 md:grid-cols-3">
                <Button 
                  onClick={handleCompleteExport}
                  onMouseEnter={() => setActiveDescription('complete')}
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
                  onMouseEnter={() => setActiveDescription('inventory')}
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
                  onMouseEnter={() => setActiveDescription('logs')}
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
            </div>
            
            <Separator className="bg-border" />
            
            {/* Image Import/Export Section */}
            <div 
              className="space-y-4 p-4 rounded-lg border border-transparent hover:border-accent/30 hover:bg-accent/5 transition-all"
              onMouseEnter={() => setActiveDescription('images')}
              onMouseLeave={() => setActiveDescription(null)}
            >
              <h4 className="font-medium text-foreground mb-2 flex items-center">
                <ImageIcon className="h-4 w-4 mr-2" />
                Image Management
                <HelpCircle className="h-4 w-4 ml-2 text-muted-foreground" />
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                Export all item images as a ZIP file or import images from a ZIP file. Images are automatically matched to items by ID.
              </p>
              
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
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Description Panel */}
      <div className="w-80">
        <Card className="bg-card border-border sticky top-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center space-x-2">
              <HelpCircle className="h-4 w-4 text-accent" />
              <span>{getDescriptionContent().title}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {getDescriptionContent().content}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
