import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  FolderOpen, Save, Clock, CheckCircle2, 
  AlertCircle, HardDrive, RefreshCw, Folder
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { autoSaveService } from "@/services/desktop/autoSaveService";

export const AutoSaveSettings = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState(autoSaveService.getSettings());
  const [isSaving, setIsSaving] = useState(false);
  const [isSelectingFolder, setIsSelectingFolder] = useState(false);

  const isDesktop = autoSaveService.isElectron();

  useEffect(() => {
    const unsubscribe = autoSaveService.subscribe(setSettings);
    autoSaveService.initialize();
    return unsubscribe;
  }, []);

  const handleSelectFolder = async () => {
    if (!isDesktop) {
      toast({
        title: "Desktop Only",
        description: "Folder selection is only available in the desktop app.",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsSelectingFolder(true);
      const folderPath = await autoSaveService.selectSaveFolder();
      
      if (folderPath) {
        toast({
          title: "Folder Selected",
          description: `Auto-save location: ${folderPath}`,
        });
      }
    } catch (error) {
      toast({
        title: "Selection Failed",
        description: "Could not select folder. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSelectingFolder(false);
    }
  };

  const handleToggleEnabled = (enabled: boolean) => {
    if (enabled && !settings.folderPath) {
      toast({
        title: "Select Folder First",
        description: "Please select a save folder before enabling auto-save.",
        variant: "destructive"
      });
      return;
    }
    autoSaveService.setEnabled(enabled);
  };

  const handleIntervalChange = (value: string) => {
    const minutes = parseInt(value, 10);
    if (!isNaN(minutes) && minutes >= 1) {
      autoSaveService.setInterval(minutes);
    }
  };

  const handleSaveNow = async () => {
    if (!settings.folderPath) {
      toast({
        title: "No Folder Selected",
        description: "Please select a save folder first.",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsSaving(true);
      const result = await autoSaveService.saveNow();
      
      if (result.success) {
        toast({
          title: "Saved Successfully",
          description: `Data saved to: ${result.filePath}`,
        });
      } else {
        toast({
          title: "Save Failed",
          description: result.error || "Could not save data.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const formatLastSaveTime = (isoString: string | null): string => {
    if (!isoString) return "Never";
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  if (!isDesktop) {
    return (
      <Card className="overflow-hidden opacity-60">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <HardDrive className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <CardTitle className="text-lg">Auto-Save</CardTitle>
              <CardDescription className="text-sm mt-0.5">
                Available in desktop app only
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Auto-save functionality requires the desktop version of the application.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden hover-scale">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <HardDrive className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg">Auto-Save</CardTitle>
              {settings.enabled && (
                <Badge variant="secondary" className="text-xs">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              )}
            </div>
            <CardDescription className="text-sm mt-0.5">
              Automatically backup your data to a selected folder
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-2">
        {/* Save Location */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Save Location</Label>
          <div className="flex gap-2">
            <div className="flex-1 px-3 py-2 rounded-md border bg-muted/50 text-sm truncate">
              {settings.folderPath || "No folder selected"}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectFolder}
              disabled={isSelectingFolder}
              className="shrink-0"
            >
              <FolderOpen className="h-4 w-4 mr-1.5" />
              {isSelectingFolder ? "Selecting..." : "Browse"}
            </Button>
          </div>
          
          {/* Folder Structure Info */}
          {settings.folderPath && (
            <div className="mt-3 p-3 rounded-lg bg-muted/40 border">
              <div className="flex items-center gap-2 mb-2">
                <Folder className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Data Organization</span>
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  Inventory/
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  ActivityLogs/
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                  Audit/
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                  SOP/
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                  Settings/
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  Backups/
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                  Images/
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enable Toggle */}
        <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30">
          <div className="flex items-center gap-2">
            <Switch
              id="autosave-enabled"
              checked={settings.enabled}
              onCheckedChange={handleToggleEnabled}
              disabled={!settings.folderPath}
            />
            <Label htmlFor="autosave-enabled" className="text-sm font-medium cursor-pointer">
              Enable Auto-Save
            </Label>
          </div>
          {!settings.folderPath && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              Select folder first
            </span>
          )}
        </div>

        {/* Interval Setting */}
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Save Interval
          </Label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={60}
              value={settings.intervalMinutes}
              onChange={(e) => handleIntervalChange(e.target.value)}
              className="w-20 h-9"
            />
            <span className="text-sm text-muted-foreground">minutes</span>
          </div>
        </div>

        {/* Last Save Info */}
        <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 text-sm">
          <span className="text-muted-foreground">Last saved:</span>
          <span className="font-medium">
            {formatLastSaveTime(settings.lastSaveTime)}
          </span>
        </div>

        {/* Save Now Button */}
        <Button
          onClick={handleSaveNow}
          disabled={isSaving || !settings.folderPath}
          className="w-full"
          variant={settings.folderPath ? "default" : "outline"}
        >
          {isSaving ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Now
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};
