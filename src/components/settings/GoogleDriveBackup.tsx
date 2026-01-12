import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Cloud, Upload, Download, Clock, CheckCircle2, 
  AlertCircle, RefreshCw, LogOut, Key, FolderSync
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { googleDriveService } from "@/services/googleDriveService";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const GoogleDriveBackup = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState(googleDriveService.getSettings());
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [showTokenDialog, setShowTokenDialog] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [accessToken, setAccessToken] = useState("");
  const [backups, setBackups] = useState<Array<{ id: string; name: string; createdTime: string }>>([]);
  const [selectedBackup, setSelectedBackup] = useState<string>("");

  useEffect(() => {
    const unsubscribe = googleDriveService.subscribe(setSettings);
    googleDriveService.initialize();
    return () => unsubscribe();
  }, []);

  const isAuthenticated = googleDriveService.isAuthenticated();

  const handleConnectGoogle = () => {
    setShowTokenDialog(true);
  };

  const handleSaveToken = () => {
    if (!accessToken.trim()) {
      toast({
        title: "Token Required",
        description: "Please enter your Google Drive access token.",
        variant: "destructive"
      });
      return;
    }

    googleDriveService.setAccessToken(accessToken.trim());
    googleDriveService.setEnabled(true);
    setAccessToken("");
    setShowTokenDialog(false);
    
    toast({
      title: "Connected",
      description: "Successfully connected to Google Drive.",
    });
  };

  const handleDisconnect = async () => {
    await googleDriveService.logout();
    toast({
      title: "Disconnected",
      description: "Google Drive connection removed.",
    });
  };

  const handleBackupNow = async () => {
    setIsBackingUp(true);
    try {
      const result = await googleDriveService.performBackup();
      if (result.success) {
        toast({
          title: "Backup Complete",
          description: `Saved as ${result.fileName}`,
        });
      } else {
        toast({
          title: "Backup Failed",
          description: result.error || "Unknown error occurred",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Backup Error",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive"
      });
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleShowRestore = async () => {
    const backupList = await googleDriveService.listBackups();
    setBackups(backupList);
    setSelectedBackup("");
    setShowRestoreDialog(true);
  };

  const handleRestore = async () => {
    if (!selectedBackup) {
      toast({
        title: "Select Backup",
        description: "Please select a backup to restore.",
        variant: "destructive"
      });
      return;
    }

    setIsRestoring(true);
    try {
      const result = await googleDriveService.restoreFromBackup(selectedBackup);
      if (result.success) {
        toast({
          title: "Restore Complete",
          description: "Data restored successfully. Refreshing page...",
        });
        setShowRestoreDialog(false);
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast({
          title: "Restore Failed",
          description: result.error || "Unknown error occurred",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Restore Error",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive"
      });
    } finally {
      setIsRestoring(false);
    }
  };

  const handleToggleAutoBackup = (enabled: boolean) => {
    googleDriveService.setAutoBackup(enabled);
  };

  const handleIntervalChange = (value: string) => {
    const minutes = parseInt(value, 10);
    if (!isNaN(minutes) && minutes >= 5) {
      googleDriveService.setInterval(minutes);
    }
  };

  const formatLastBackupTime = (isoString: string | null): string => {
    if (!isoString) return "Never";
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  const formatBackupTime = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  return (
    <>
      <Card className="overflow-hidden hover-scale">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg ${isAuthenticated ? 'bg-success/10' : 'bg-muted'}`}>
              <Cloud className={`h-5 w-5 ${isAuthenticated ? 'text-success' : 'text-muted-foreground'}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">Google Drive Backup</CardTitle>
                {isAuthenticated && (
                  <Badge variant="secondary" className="text-xs bg-success/10 text-success">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Connected
                  </Badge>
                )}
              </div>
              <CardDescription className="text-sm mt-0.5">
                Securely backup your data to Google Drive
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          {!isAuthenticated ? (
            // Not connected state
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 border border-dashed">
                <div className="text-center space-y-3">
                  <Cloud className="h-10 w-10 mx-auto text-muted-foreground" />
                  <div>
                    <p className="font-medium">Connect to Google Drive</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Backup your inventory data to Google Drive for safe keeping
                    </p>
                  </div>
                  <Button onClick={handleConnectGoogle} className="w-full">
                    <Key className="h-4 w-4 mr-2" />
                    Connect with Access Token
                  </Button>
                </div>
              </div>
              
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <div className="flex gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-700">
                    <p className="font-medium">How to get an access token:</p>
                    <ol className="list-decimal list-inside mt-1 space-y-1 text-amber-600">
                      <li>Go to Google OAuth 2.0 Playground</li>
                      <li>Select Drive API v3 scope</li>
                      <li>Authorize and exchange for tokens</li>
                      <li>Copy the access token here</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Connected state
            <div className="space-y-4">
              {/* Backup folder info */}
              {settings.folderName && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
                  <FolderSync className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">Folder:</span>
                  <span className="font-medium">{settings.folderName}</span>
                </div>
              )}

              {/* Auto-backup toggle */}
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2">
                  <Switch
                    id="auto-backup"
                    checked={settings.autoBackup}
                    onCheckedChange={handleToggleAutoBackup}
                  />
                  <Label htmlFor="auto-backup" className="text-sm font-medium cursor-pointer">
                    Enable Auto-Backup
                  </Label>
                </div>
              </div>

              {/* Interval setting */}
              {settings.autoBackup && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Backup Interval
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={5}
                      max={1440}
                      value={settings.intervalMinutes}
                      onChange={(e) => handleIntervalChange(e.target.value)}
                      className="w-20 h-9"
                    />
                    <span className="text-sm text-muted-foreground">minutes</span>
                  </div>
                </div>
              )}

              {/* Last backup info */}
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 text-sm">
                <span className="text-muted-foreground">Last backup:</span>
                <span className="font-medium">
                  {formatLastBackupTime(settings.lastBackupTime)}
                </span>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={handleBackupNow}
                  disabled={isBackingUp}
                  className="w-full"
                >
                  {isBackingUp ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Backing up...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Backup Now
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleShowRestore}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Restore
                </Button>
              </div>

              {/* Disconnect button */}
              <Button
                onClick={handleDisconnect}
                variant="ghost"
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Disconnect Google Drive
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Token Input Dialog */}
      <Dialog open={showTokenDialog} onOpenChange={setShowTokenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect Google Drive</DialogTitle>
            <DialogDescription>
              Enter your Google Drive access token to enable cloud backup.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="access-token">Access Token</Label>
              <Input
                id="access-token"
                type="password"
                placeholder="Paste your access token here"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
              />
            </div>
            <div className="p-3 rounded-lg bg-muted text-xs text-muted-foreground">
              <p className="font-medium mb-1">Get your token:</p>
              <p>Visit <a href="https://developers.google.com/oauthplayground/" target="_blank" rel="noopener noreferrer" className="text-primary underline">OAuth 2.0 Playground</a>, select "Drive API v3" → ".../auth/drive.file", authorize, and copy the access token.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTokenDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveToken}>
              Connect
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Dialog */}
      <Dialog open={showRestoreDialog} onOpenChange={setShowRestoreDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore from Backup</DialogTitle>
            <DialogDescription>
              Select a backup to restore. This will replace your current data.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {backups.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Cloud className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p>No backups found</p>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Select Backup</Label>
                <Select value={selectedBackup} onValueChange={setSelectedBackup}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a backup file" />
                  </SelectTrigger>
                  <SelectContent>
                    {backups.map((backup) => (
                      <SelectItem key={backup.id} value={backup.id}>
                        <div className="flex flex-col">
                          <span className="text-sm">{backup.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatBackupTime(backup.createdTime)}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive">
              <div className="flex gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <p>
                  <strong>Warning:</strong> Restoring will replace all current data with the backup. This action cannot be undone.
                </p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRestoreDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleRestore} 
              disabled={!selectedBackup || isRestoring}
              variant="destructive"
            >
              {isRestoring ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Restoring...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Restore Backup
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
