import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Cloud, Upload, Download, RefreshCw, LogOut,
  FileSpreadsheet, CheckCircle2, Link2, Plus,
  ExternalLink, FolderSync, Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { googleDriveService } from "@/services/googleDriveService";
import { googleSheetsService } from "@/services/googleSheetsService";
import { GoogleOAuthButton } from "./GoogleOAuthButton";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from "@/components/ui/tabs";

export const CloudSyncSection = () => {
  const { toast } = useToast();
  
  // Drive state
  const [driveSettings, setDriveSettings] = useState(googleDriveService.getSettings());
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [backups, setBackups] = useState<Array<{ id: string; name: string; createdTime: string }>>([]);
  const [selectedBackup, setSelectedBackup] = useState("");
  
  // Sheets state
  const [sheetsSettings, setSheetsSettings] = useState(googleSheetsService.getSettings());
  const [isSyncing, setIsSyncing] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [spreadsheetId, setSpreadsheetId] = useState("");
  const [newSheetName, setNewSheetName] = useState("Inventory Tracker");
  
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(googleDriveService.isAuthenticated());

  useEffect(() => {
    const unsubDrive = googleDriveService.subscribe(setDriveSettings);
    const unsubSheets = googleSheetsService.subscribe(setSheetsSettings);
    googleDriveService.initialize();
    return () => { unsubDrive(); unsubSheets(); };
  }, []);

  const isLinked = googleSheetsService.isLinked();

  const handleAuthChange = (authenticated: boolean) => {
    setIsAuthenticated(authenticated);
    if (authenticated) googleDriveService.setEnabled(true);
  };

  const handleDisconnect = async () => {
    await googleDriveService.disconnect();
    await googleSheetsService.disconnect();
    setIsAuthenticated(false);
    toast({ title: "Disconnected", description: "Google services disconnected." });
  };

  // Drive handlers
  const handleBackupNow = async () => {
    setIsBackingUp(true);
    try {
      const result = await googleDriveService.performBackup();
      toast({
        title: result.success ? "Backup Complete" : "Backup Failed",
        description: result.success ? `Saved as ${result.fileName}` : (result.error || "Unknown error"),
        variant: result.success ? "default" : "destructive"
      });
    } catch (error) {
      toast({ title: "Backup Error", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleShowRestore = async () => {
    const list = await googleDriveService.listBackups();
    setBackups(list);
    setSelectedBackup("");
    setShowRestoreDialog(true);
  };

  const handleRestore = async () => {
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

  // Sheets handlers
  const handleCreateNewSheet = async () => {
    if (!newSheetName.trim()) return;
    setIsSyncing(true);
    const result = await googleSheetsService.createNewSpreadsheet(newSheetName.trim());
    setIsSyncing(false);
    if (result.success) {
      toast({ title: "Spreadsheet Created", description: `Created "${newSheetName}".` });
      setShowLinkDialog(false);
      setNewSheetName("Inventory Tracker");
    } else {
      toast({ title: "Creation Failed", description: result.error || "Could not create", variant: "destructive" });
    }
  };

  const handleLinkExisting = async () => {
    if (!spreadsheetId.trim()) return;
    setIsSyncing(true);
    const result = await googleSheetsService.linkExistingSpreadsheet(spreadsheetId.trim());
    setIsSyncing(false);
    if (result.success) {
      toast({ title: "Spreadsheet Linked", description: `Linked to "${result.name}".` });
      setShowLinkDialog(false);
      setSpreadsheetId("");
    } else {
      toast({ title: "Link Failed", description: result.error || "Could not link", variant: "destructive" });
    }
  };

  const handleSyncNow = async () => {
    setIsSyncing(true);
    const result = await googleSheetsService.syncToSheet();
    setIsSyncing(false);
    toast({
      title: result.success ? "Sync Complete" : "Sync Failed",
      description: result.success ? "All data synced." : (result.error || "Unknown error"),
      variant: result.success ? "default" : "destructive"
    });
  };

  const handlePullFromSheet = async () => {
    setIsSyncing(true);
    const result = await googleSheetsService.syncFromSheet();
    setIsSyncing(false);
    toast({
      title: result.success ? "Pull Complete" : "Pull Failed",
      description: result.success ? `Updated ${result.itemCount} items.` : (result.error || "Unknown error"),
      variant: result.success ? "default" : "destructive"
    });
  };

  const formatTime = (iso: string | null) => iso ? new Date(iso).toLocaleString() : "Never";

  if (!isAuthenticated) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-lg bg-muted/50 border border-dashed text-center space-y-3">
          <Cloud className="h-10 w-10 mx-auto text-muted-foreground" />
          <div>
            <p className="font-medium">Connect to Google</p>
            <p className="text-sm text-muted-foreground mt-1">
              Sign in to enable Drive backups and Sheets sync
            </p>
          </div>
        </div>
        <GoogleOAuthButton onAuthChange={handleAuthChange} />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Google Drive Backup */}
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-primary" />
              <span className="font-medium text-sm">Google Drive Backup</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="auto-backup"
                checked={driveSettings.autoBackup}
                onCheckedChange={(v) => googleDriveService.setAutoBackup(v)}
              />
              <Label htmlFor="auto-backup" className="text-xs text-muted-foreground cursor-pointer">Auto</Label>
            </div>
          </div>

          {driveSettings.autoBackup && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>Every</span>
              <Input
                type="number"
                min={5}
                max={1440}
                value={driveSettings.intervalMinutes}
                onChange={(e) => {
                  const m = parseInt(e.target.value, 10);
                  if (!isNaN(m) && m >= 5) googleDriveService.setInterval(m);
                }}
                className="w-16 h-7 text-xs"
              />
              <span>min</span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Last backup: {formatTime(driveSettings.lastBackupTime)}</span>
            {driveSettings.folderName && (
              <span className="flex items-center gap-1">
                <FolderSync className="h-3 w-3" />
                {driveSettings.folderName}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={handleBackupNow} disabled={isBackingUp}>
              {isBackingUp ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Upload className="h-3.5 w-3.5 mr-1.5" />}
              {isBackingUp ? "Backing up..." : "Backup Now"}
            </Button>
            <Button size="sm" variant="outline" onClick={handleShowRestore}>
              <Download className="h-3.5 w-3.5 mr-1.5" />
              Restore
            </Button>
          </div>
        </div>

        {/* Google Sheets Sync */}
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-primary" />
              <span className="font-medium text-sm">Google Sheets Sync</span>
            </div>
            {isLinked ? (
              <Badge variant="secondary" className="text-xs bg-success/10 text-success">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Linked
              </Badge>
            ) : null}
          </div>

          {!isLinked ? (
            <Button size="sm" onClick={() => setShowLinkDialog(true)} className="w-full">
              <Link2 className="h-3.5 w-3.5 mr-1.5" />
              Link Spreadsheet
            </Button>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
                  <FileSpreadsheet className="h-3 w-3 shrink-0" />
                  <span className="truncate">{sheetsSettings.spreadsheetName}</span>
                </div>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => {
                  const url = googleSheetsService.getSpreadsheetUrl();
                  if (url) window.open(url, '_blank');
                }}>
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    id="auto-sync"
                    checked={sheetsSettings.autoSync}
                    onCheckedChange={(v) => googleSheetsService.setAutoSync(v)}
                  />
                  <Label htmlFor="auto-sync" className="text-xs cursor-pointer">Auto-sync</Label>
                </div>
                <span className="text-xs text-muted-foreground">
                  Last: {formatTime(sheetsSettings.lastSyncTime)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" onClick={handleSyncNow} disabled={isSyncing}>
                  {isSyncing ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Upload className="h-3.5 w-3.5 mr-1.5" />}
                  {isSyncing ? "Syncing..." : "Push"}
                </Button>
                <Button size="sm" variant="outline" onClick={handlePullFromSheet} disabled={isSyncing}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  Pull
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Disconnect */}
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

      {/* Restore Dialog */}
      <Dialog open={showRestoreDialog} onOpenChange={setShowRestoreDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore from Backup</DialogTitle>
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
            <Button onClick={handleRestore} disabled={!selectedBackup || isRestoring} variant="destructive">
              {isRestoring ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Restoring...</> : <><Download className="h-4 w-4 mr-2" />Restore</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Link Spreadsheet Dialog */}
      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Link Spreadsheet</DialogTitle>
            <DialogDescription>Create a new spreadsheet or link an existing one.</DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="create" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="create">Create New</TabsTrigger>
              <TabsTrigger value="link">Link Existing</TabsTrigger>
            </TabsList>
            <TabsContent value="create" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="sheet-name">Spreadsheet Name</Label>
                <Input id="sheet-name" placeholder="e.g., Inventory Tracker" value={newSheetName} onChange={(e) => setNewSheetName(e.target.value)} />
              </div>
              <Button onClick={handleCreateNewSheet} disabled={isSyncing} className="w-full">
                {isSyncing ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Creating...</> : <><Plus className="h-4 w-4 mr-2" />Create Spreadsheet</>}
              </Button>
            </TabsContent>
            <TabsContent value="link" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="spreadsheet-id">Spreadsheet ID</Label>
                <Input id="spreadsheet-id" placeholder="From the spreadsheet URL" value={spreadsheetId} onChange={(e) => setSpreadsheetId(e.target.value)} />
                <p className="text-xs text-muted-foreground">
                  Find it in: docs.google.com/spreadsheets/d/<span className="font-medium">ID</span>/edit
                </p>
              </div>
              <Button onClick={handleLinkExisting} disabled={isSyncing} className="w-full">
                {isSyncing ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Linking...</> : <><Link2 className="h-4 w-4 mr-2" />Link Spreadsheet</>}
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
};
