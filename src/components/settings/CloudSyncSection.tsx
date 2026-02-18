import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Download, Upload, RefreshCw, Cloud, HardDrive, LogOut, FileDown, FileUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { googleDriveService } from "@/services/googleDriveService";
import { GoogleOAuthButton } from "./GoogleOAuthButton";
import { localInventoryService } from "@/services/localStorage/localInventoryService";
import { localBrandService } from "@/services/localStorage/localBrandService";
import { localCategoryService } from "@/services/localStorage/localCategoryService";
import { localLogService } from "@/services/localStorage/localLogService";
import { locationService } from "@/services/cache/locationService";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export const CloudSyncSection = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Local backup state
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // Drive state
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [backups, setBackups] = useState<Array<{ id: string; name: string; createdTime: string }>>([]);
  const [selectedBackup, setSelectedBackup] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(googleDriveService.isAuthenticated());

  // --- Local file backup/restore ---
  const gatherBackupData = async () => {
    return {
      timestamp: new Date().toISOString(),
      version: '1.0',
      inventory: await localInventoryService.getAllItems(),
      brands: await localBrandService.getAllBrands(),
      categories: await localCategoryService.getAllCategories(),
      locations: locationService.getLocations(),
      activityLogs: await localLogService.getAllLogs(),
      settings: {
        categoryPrefixes: localStorage.getItem('category_prefixes'),
        userProfile: localStorage.getItem('user_profile'),
      },
    };
  };

  const handleDownloadBackup = async () => {
    setIsExporting(true);
    try {
      const data = await gatherBackupData();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventory_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: "Backup Downloaded", description: "Save this file to Google Drive, Dropbox, or anywhere safe." });
    } catch (error) {
      toast({ title: "Export Failed", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };

  const handleRestoreFromFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target?.result as string);
        
        if (backupData.inventory) localStorage.setItem('inventory_items', JSON.stringify(backupData.inventory));
        if (backupData.brands) localStorage.setItem('brands', JSON.stringify(backupData.brands));
        if (backupData.categories) localStorage.setItem('categories', JSON.stringify(backupData.categories));
        if (backupData.locations) localStorage.setItem('locations', JSON.stringify(backupData.locations));
        if (backupData.activityLogs) localStorage.setItem('activity_logs', JSON.stringify(backupData.activityLogs));
        if (backupData.settings) {
          if (backupData.settings.categoryPrefixes) localStorage.setItem('category_prefixes', backupData.settings.categoryPrefixes);
          if (backupData.settings.userProfile) localStorage.setItem('user_profile', backupData.settings.userProfile);
        }

        toast({ title: "Restore Complete", description: "Refreshing page..." });
        setTimeout(() => window.location.reload(), 1500);
      } catch {
        toast({ title: "Invalid File", description: "The file is not a valid backup.", variant: "destructive" });
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  // --- Google Drive ---
  const handleAuthChange = (authenticated: boolean) => {
    setIsAuthenticated(authenticated);
    if (authenticated) googleDriveService.setEnabled(true);
  };

  const handleDisconnect = async () => {
    await googleDriveService.disconnect();
    setIsAuthenticated(false);
    toast({ title: "Disconnected", description: "Google Drive disconnected." });
  };

  const handleSaveToDrive = async () => {
    setIsBackingUp(true);
    try {
      const result = await googleDriveService.performBackup();
      toast({
        title: result.success ? "Saved to Drive" : "Save Failed",
        description: result.success ? `Saved as ${result.fileName}` : (result.error || "Unknown error"),
        variant: result.success ? "default" : "destructive"
      });
    } catch (error) {
      toast({ title: "Save Error", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleLoadFromDrive = async () => {
    const list = await googleDriveService.listBackups();
    setBackups(list);
    setSelectedBackup("");
    setShowRestoreDialog(true);
  };

  const handleRestoreFromDrive = async () => {
    if (!selectedBackup) return;
    setIsRestoring(true);
    try {
      const result = await googleDriveService.restoreFromBackup(selectedBackup);
      if (result.success) {
        toast({ title: "Restore Complete", description: "Refreshing page..." });
        setShowRestoreDialog(false);
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast({ title: "Restore Failed", description: result.error || "Unknown error", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Restore Error", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <>
      <div className="space-y-4">
        {/* Option A: Local File Backup */}
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center gap-2">
            <HardDrive className="h-4 w-4 text-primary" />
            <span className="font-medium text-sm">File Backup</span>
            <span className="text-xs text-muted-foreground ml-auto">No setup needed</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Download your data as a file. Save it to Google Drive, Dropbox, iCloud — anywhere you want.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={handleDownloadBackup} disabled={isExporting}>
              {isExporting ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5 mr-1.5" />}
              {isExporting ? "Exporting..." : "Download Backup"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isImporting}>
              {isImporting ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <FileUp className="h-3.5 w-3.5 mr-1.5" />}
              {isImporting ? "Restoring..." : "Restore from File"}
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleRestoreFromFile}
            className="hidden"
          />
        </div>

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">or connect Google Drive</span>
          <Separator className="flex-1" />
        </div>

        {/* Option B: Google Drive */}
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-primary" />
            <span className="font-medium text-sm">Google Drive</span>
          </div>

          {!isAuthenticated ? (
            <GoogleOAuthButton onAuthChange={handleAuthChange} />
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" onClick={handleSaveToDrive} disabled={isBackingUp}>
                  {isBackingUp ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Upload className="h-3.5 w-3.5 mr-1.5" />}
                  {isBackingUp ? "Saving..." : "Save to Drive"}
                </Button>
                <Button size="sm" variant="outline" onClick={handleLoadFromDrive}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  Load from Drive
                </Button>
              </div>
              <Button
                onClick={handleDisconnect}
                variant="ghost"
                size="sm"
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-3.5 w-3.5 mr-1.5" />
                Disconnect Google
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Restore from Drive Dialog */}
      <Dialog open={showRestoreDialog} onOpenChange={setShowRestoreDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Load from Google Drive</DialogTitle>
            <DialogDescription>Select a backup to restore. This will replace your current data.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {backups.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <Cloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No backups found</p>
              </div>
            ) : (
              <Select value={selectedBackup} onValueChange={setSelectedBackup}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a backup" />
                </SelectTrigger>
                <SelectContent>
                  {backups.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name} — {new Date(b.createdTime).toLocaleString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRestoreDialog(false)}>Cancel</Button>
            <Button onClick={handleRestoreFromDrive} disabled={!selectedBackup || isRestoring} variant="destructive">
              {isRestoring ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Restoring...</> : <><Download className="h-4 w-4 mr-2" />Restore</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
