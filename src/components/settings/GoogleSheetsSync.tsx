import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  FileSpreadsheet, RefreshCw, CheckCircle2, AlertCircle, 
  Key, LogOut, ExternalLink, Upload, Download, Link2, Plus
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { googleSheetsService } from "@/services/googleSheetsService";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export const GoogleSheetsSync = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState(googleSheetsService.getSettings());
  const [isSyncing, setIsSyncing] = useState(false);
  const [showTokenDialog, setShowTokenDialog] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [accessToken, setAccessToken] = useState("");
  const [spreadsheetId, setSpreadsheetId] = useState("");
  const [newSheetName, setNewSheetName] = useState("Inventory Tracker");

  useEffect(() => {
    const unsubscribe = googleSheetsService.subscribe(setSettings);
    return () => unsubscribe();
  }, []);

  const isAuthenticated = googleSheetsService.isAuthenticated();
  const isLinked = googleSheetsService.isLinked();

  const handleConnectGoogle = () => {
    setShowTokenDialog(true);
  };

  const handleSaveToken = () => {
    if (!accessToken.trim()) {
      toast({
        title: "Token Required",
        description: "Please enter your Google Sheets access token.",
        variant: "destructive"
      });
      return;
    }

    googleSheetsService.setAccessToken(accessToken.trim());
    setAccessToken("");
    setShowTokenDialog(false);
    
    toast({
      title: "Connected",
      description: "Successfully authenticated. Now link or create a spreadsheet.",
    });
    
    // Open link dialog
    setShowLinkDialog(true);
  };

  const handleDisconnect = async () => {
    await googleSheetsService.disconnect();
    toast({
      title: "Disconnected",
      description: "Google Sheets connection removed.",
    });
  };

  const handleCreateNewSheet = async () => {
    if (!newSheetName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a name for the spreadsheet.",
        variant: "destructive"
      });
      return;
    }

    setIsSyncing(true);
    const result = await googleSheetsService.createNewSpreadsheet(newSheetName.trim());
    setIsSyncing(false);

    if (result.success) {
      toast({
        title: "Spreadsheet Created",
        description: `Created "${newSheetName}" and ready to sync.`,
      });
      setShowLinkDialog(false);
      setNewSheetName("Inventory Tracker");
    } else {
      toast({
        title: "Creation Failed",
        description: result.error || "Could not create spreadsheet",
        variant: "destructive"
      });
    }
  };

  const handleLinkExisting = async () => {
    if (!spreadsheetId.trim()) {
      toast({
        title: "ID Required",
        description: "Please enter a spreadsheet ID.",
        variant: "destructive"
      });
      return;
    }

    setIsSyncing(true);
    const result = await googleSheetsService.linkExistingSpreadsheet(spreadsheetId.trim());
    setIsSyncing(false);

    if (result.success) {
      toast({
        title: "Spreadsheet Linked",
        description: `Linked to "${result.name}".`,
      });
      setShowLinkDialog(false);
      setSpreadsheetId("");
    } else {
      toast({
        title: "Link Failed",
        description: result.error || "Could not link spreadsheet",
        variant: "destructive"
      });
    }
  };

  const handleSyncNow = async () => {
    setIsSyncing(true);
    const result = await googleSheetsService.syncToSheet();
    setIsSyncing(false);

    if (result.success) {
      toast({
        title: "Sync Complete",
        description: result.summary ? `Synced: ${result.summary}` : "All data synced to Google Sheets.",
      });
    } else {
      toast({
        title: "Sync Failed",
        description: result.error || "Unknown error occurred",
        variant: "destructive"
      });
    }
  };

  const handlePullFromSheet = async () => {
    setIsSyncing(true);
    const result = await googleSheetsService.syncFromSheet();
    setIsSyncing(false);

    if (result.success) {
      toast({
        title: "Pull Complete",
        description: `Updated ${result.itemCount} items from Google Sheets.`,
      });
    } else {
      toast({
        title: "Pull Failed",
        description: result.error || "Unknown error occurred",
        variant: "destructive"
      });
    }
  };

  const handleToggleAutoSync = (enabled: boolean) => {
    googleSheetsService.setAutoSync(enabled);
    toast({
      title: enabled ? "Auto-Sync Enabled" : "Auto-Sync Disabled",
      description: enabled 
        ? "Changes will automatically sync to Google Sheets." 
        : "Manual sync required for updates.",
    });
  };

  const formatLastSyncTime = (isoString: string | null): string => {
    if (!isoString) return "Never";
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  const openSpreadsheet = () => {
    const url = googleSheetsService.getSpreadsheetUrl();
    if (url) {
      window.open(url, '_blank');
    }
  };

  return (
    <>
      <Card className="overflow-hidden hover-scale">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg ${isLinked ? 'bg-success/10' : 'bg-muted'}`}>
              <FileSpreadsheet className={`h-5 w-5 ${isLinked ? 'text-success' : 'text-muted-foreground'}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">Google Sheets Sync</CardTitle>
                {isLinked && (
                  <Badge variant="secondary" className="text-xs bg-success/10 text-success">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Linked
                  </Badge>
                )}
              </div>
              <CardDescription className="text-sm mt-0.5">
                Sync inventory data with Google Sheets in real-time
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
                  <FileSpreadsheet className="h-10 w-10 mx-auto text-muted-foreground" />
                  <div>
                    <p className="font-medium">Connect to Google Sheets</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Sync your inventory data with a Google Spreadsheet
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
                      <li>Select "Google Sheets API v4" scope</li>
                      <li>Authorize and exchange for tokens</li>
                      <li>Copy the access token here</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          ) : !isLinked ? (
            // Authenticated but not linked
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 border border-dashed">
                <div className="text-center space-y-3">
                  <Link2 className="h-10 w-10 mx-auto text-muted-foreground" />
                  <div>
                    <p className="font-medium">Link a Spreadsheet</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Create a new spreadsheet or link an existing one
                    </p>
                  </div>
                  <Button onClick={() => setShowLinkDialog(true)} className="w-full">
                    <Link2 className="h-4 w-4 mr-2" />
                    Link Spreadsheet
                  </Button>
                </div>
              </div>
              
              <Button
                onClick={handleDisconnect}
                variant="ghost"
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Disconnect
              </Button>
            </div>
          ) : (
            // Fully connected state
            <div className="space-y-4">
              {/* Spreadsheet info */}
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-sm min-w-0">
                  <FileSpreadsheet className="h-4 w-4 text-primary shrink-0" />
                  <span className="font-medium truncate">{settings.spreadsheetName}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={openSpreadsheet}>
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>

              {/* Auto-sync toggle */}
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2">
                  <Switch
                    id="auto-sync"
                    checked={settings.autoSync}
                    onCheckedChange={handleToggleAutoSync}
                  />
                  <Label htmlFor="auto-sync" className="text-sm font-medium cursor-pointer">
                    Auto-Sync on Changes
                  </Label>
                </div>
                {settings.autoSync && (
                  <Badge variant="secondary" className="text-xs">
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                )}
              </div>

              {/* Last sync info */}
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 text-sm">
                <span className="text-muted-foreground">Last sync:</span>
                <span className="font-medium">
                  {formatLastSyncTime(settings.lastSyncTime)}
                </span>
              </div>

              {/* Sync buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={handleSyncNow}
                  disabled={isSyncing}
                  className="w-full"
                >
                  {isSyncing ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Push to Sheet
                    </>
                  )}
                </Button>
                <Button
                  onClick={handlePullFromSheet}
                  variant="outline"
                  disabled={isSyncing}
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Pull from Sheet
                </Button>
              </div>

              {/* Disconnect button */}
              <Button
                onClick={handleDisconnect}
                variant="ghost"
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Disconnect Google Sheets
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Token Input Dialog */}
      <Dialog open={showTokenDialog} onOpenChange={setShowTokenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect Google Sheets</DialogTitle>
            <DialogDescription>
              Enter your Google Sheets API access token to enable syncing.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="sheets-token">Access Token</Label>
              <Input
                id="sheets-token"
                type="password"
                placeholder="Paste your access token here"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
              />
            </div>
            <div className="p-3 rounded-lg bg-muted text-xs text-muted-foreground">
              <p className="font-medium mb-1">Get your token:</p>
              <p>Visit <a href="https://developers.google.com/oauthplayground/" target="_blank" rel="noopener noreferrer" className="text-primary underline">OAuth 2.0 Playground</a>, select "Google Sheets API v4" → ".../auth/spreadsheets", authorize, and copy the access token.</p>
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

      {/* Link Spreadsheet Dialog */}
      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Link Spreadsheet</DialogTitle>
            <DialogDescription>
              Create a new spreadsheet or link an existing one.
            </DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="create" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="create">Create New</TabsTrigger>
              <TabsTrigger value="link">Link Existing</TabsTrigger>
            </TabsList>
            <TabsContent value="create" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="sheet-name">Spreadsheet Name</Label>
                <Input
                  id="sheet-name"
                  placeholder="e.g., Inventory Tracker"
                  value={newSheetName}
                  onChange={(e) => setNewSheetName(e.target.value)}
                />
              </div>
              <Button onClick={handleCreateNewSheet} disabled={isSyncing} className="w-full">
                {isSyncing ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Spreadsheet
                  </>
                )}
              </Button>
            </TabsContent>
            <TabsContent value="link" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="spreadsheet-id">Spreadsheet ID</Label>
                <Input
                  id="spreadsheet-id"
                  placeholder="e.g., 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                  value={spreadsheetId}
                  onChange={(e) => setSpreadsheetId(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Find the ID in the spreadsheet URL: docs.google.com/spreadsheets/d/<span className="font-medium">SPREADSHEET_ID</span>/edit
                </p>
              </div>
              <Button onClick={handleLinkExisting} disabled={isSyncing} className="w-full">
                {isSyncing ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Linking...
                  </>
                ) : (
                  <>
                    <Link2 className="h-4 w-4 mr-2" />
                    Link Spreadsheet
                  </>
                )}
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
};
