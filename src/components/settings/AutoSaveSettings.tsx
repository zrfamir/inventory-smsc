import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  FolderOpen, Save, Clock, CheckCircle2, 
  AlertCircle, HardDrive, RefreshCw, Folder, Smartphone,
  MapPin
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { autoSaveService } from "@/services/desktop/autoSaveService";
import { mobileAutoSaveService } from "@/services/mobile/mobileAutoSaveService";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Predefined mobile save locations
const MOBILE_SAVE_LOCATIONS = [
  { id: 'documents', label: 'Documents', path: 'Documents' },
  { id: 'downloads', label: 'Downloads', path: 'Downloads' },
  { id: 'external', label: 'External Storage', path: 'ExternalStorage' },
  { id: 'custom', label: 'Custom Folder', path: 'Custom' },
] as const;

export const AutoSaveSettings = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState(autoSaveService.getSettings());
  const [mobileSettings, setMobileSettings] = useState(mobileAutoSaveService.getSettings());
  const [isSaving, setIsSaving] = useState(false);
  const [isSelectingFolder, setIsSelectingFolder] = useState(false);
  const [isInitializingMobile, setIsInitializingMobile] = useState(false);
  const [selectedMobileLocation, setSelectedMobileLocation] = useState<string>('documents');
  const [customFolderPath, setCustomFolderPath] = useState<string>('InventoryManagerData');
  const [manualDesktopPath, setManualDesktopPath] = useState<string>(settings.folderPath || '');
  const [showManualPathInput, setShowManualPathInput] = useState(false);

  const isDesktop = autoSaveService.isElectron();
  const isMobile = !isDesktop && mobileAutoSaveService.isCapacitor();

  useEffect(() => {
    const unsubscribeDesktop = autoSaveService.subscribe((newSettings) => {
      setSettings(newSettings);
      // Keep manual path input synced with current folder path
      if (newSettings.folderPath && !showManualPathInput) {
        setManualDesktopPath(newSettings.folderPath);
      }
    });
    const unsubscribeMobile = mobileAutoSaveService.subscribe(setMobileSettings);
    
    if (isDesktop) {
      autoSaveService.initialize();
    }
    if (isMobile) {
      mobileAutoSaveService.initialize();
      const savedLocation = localStorage.getItem('mobile_autosave_location');
      if (savedLocation) {
        setSelectedMobileLocation(savedLocation);
      }
      const savedCustomPath = localStorage.getItem('mobile_autosave_custom_path');
      if (savedCustomPath) {
        setCustomFolderPath(savedCustomPath);
      }
    }
    
    return () => {
      unsubscribeDesktop();
      unsubscribeMobile();
    };
  }, [isDesktop, isMobile]);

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

  const handleMobileLocationChange = async (locationId: string) => {
    setSelectedMobileLocation(locationId);
    localStorage.setItem('mobile_autosave_location', locationId);
    
    // Don't auto-apply custom — wait for user to set the path
    if (locationId === 'custom') return;

    try {
      setIsInitializingMobile(true);
      const location = MOBILE_SAVE_LOCATIONS.find(l => l.id === locationId);
      if (location) {
        await mobileAutoSaveService.setCustomSaveLocation(location.path);
        toast({
          title: "Location Updated",
          description: `Auto-save location set to ${location.label}`,
        });
      }
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Could not update save location. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsInitializingMobile(false);
    }
  };

  const handleApplyCustomPath = async () => {
    if (!customFolderPath.trim()) {
      toast({ title: "Enter a folder path", variant: "destructive" });
      return;
    }
    try {
      setIsInitializingMobile(true);
      localStorage.setItem('mobile_autosave_custom_path', customFolderPath);
      await mobileAutoSaveService.setCustomSaveLocation('Custom', customFolderPath.trim());
      toast({
        title: "Custom Location Set",
        description: `Saving to: ${customFolderPath.trim()}`,
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Could not set custom location. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsInitializingMobile(false);
    }
  };

  const handleInitializeMobile = async () => {
    try {
      setIsInitializingMobile(true);
      await mobileAutoSaveService.initializeFolderStructure();
      toast({
        title: "Storage Initialized",
        description: "Auto-save folder structure created.",
      });
    } catch (error) {
      toast({
        title: "Initialization Failed",
        description: "Could not initialize storage. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsInitializingMobile(false);
    }
  };

  const handleToggleEnabled = (enabled: boolean) => {
    if (isDesktop) {
      if (enabled && !settings.folderPath) {
        toast({
          title: "Select Folder First",
          description: "Please select a save folder before enabling auto-save.",
          variant: "destructive"
        });
        return;
      }
      autoSaveService.setEnabled(enabled);
    } else if (isMobile) {
      mobileAutoSaveService.setEnabled(enabled);
    }
  };

  const handleIntervalChange = (value: string) => {
    const minutes = parseInt(value, 10);
    if (!isNaN(minutes) && minutes >= 1) {
      if (isDesktop) {
        autoSaveService.setInterval(minutes);
      } else if (isMobile) {
        mobileAutoSaveService.setInterval(minutes);
      }
    }
  };

  const handleSaveNow = async () => {
    try {
      setIsSaving(true);
      
      let result;
      if (isDesktop) {
        if (!settings.folderPath) {
          toast({
            title: "No Folder Selected",
            description: "Please select a save folder first.",
            variant: "destructive"
          });
          return;
        }
        result = await autoSaveService.saveNow();
      } else if (isMobile) {
        result = await mobileAutoSaveService.saveNow();
      } else {
        toast({
          title: "Not Available",
          description: "Auto-save requires desktop or mobile app.",
          variant: "destructive"
        });
        return;
      }
      
      if (result?.success) {
        toast({
          title: "Saved Successfully",
          description: `Data saved to: ${result.filePath}`,
        });
      } else {
        toast({
          title: "Save Failed",
          description: result?.error || "Could not save data.",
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

  // Web browser - not supported
  if (!isDesktop && !isMobile) {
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
                Available in desktop & mobile app only
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Auto-save functionality requires the desktop or mobile version of the application.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Get current settings based on platform
  const currentSettings = isMobile ? mobileSettings : settings;
  const currentEnabled = currentSettings.enabled;
  const currentInterval = currentSettings.intervalMinutes;
  const currentLastSave = currentSettings.lastSaveTime;
  const currentPath = isMobile 
    ? selectedMobileLocation === 'custom' 
      ? customFolderPath 
      : `${selectedMobileLocation === 'documents' ? 'Documents' : selectedMobileLocation === 'downloads' ? 'Downloads' : 'External Storage'}/${mobileSettings.folderPath || 'InventoryManagerData'}`
    : settings.folderPath;

  return (
    <Card className="overflow-hidden hover-scale">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            {isMobile ? (
              <Smartphone className="h-5 w-5 text-primary" />
            ) : (
              <HardDrive className="h-5 w-5 text-primary" />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg">Auto-Save</CardTitle>
              {currentEnabled && (
                <Badge variant="secondary" className="text-xs">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              )}
              <Badge variant="outline" className="text-xs">
                {isMobile ? 'Mobile' : 'Desktop'}
              </Badge>
            </div>
            <CardDescription className="text-sm mt-0.5">
              Automatically backup your data to {isMobile ? 'device storage' : 'a selected folder'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-2">
        {/* Save Location */}
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            Save Location
          </Label>
          
          {isMobile ? (
            <div className="space-y-2">
              <Select value={selectedMobileLocation} onValueChange={handleMobileLocationChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select save location" />
                </SelectTrigger>
                <SelectContent>
                  {MOBILE_SAVE_LOCATIONS.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      <div className="flex items-center gap-2">
                        <Folder className="h-4 w-4" />
                        {location.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedMobileLocation === 'custom' ? (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Enter folder path (relative to external storage)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      value={customFolderPath}
                      onChange={(e) => setCustomFolderPath(e.target.value)}
                      placeholder="e.g. MyApp/Data or Download/InventoryBackup"
                      className="flex-1 h-9 text-sm"
                    />
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleApplyCustomPath}
                      disabled={isInitializingMobile}
                      className="shrink-0"
                    >
                      <FolderOpen className="h-4 w-4 mr-1.5" />
                      {isInitializingMobile ? "Setting..." : "Apply"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 px-3 py-2 rounded-md border bg-muted/50 text-sm truncate">
                  {currentPath}
                </div>
              )}
              
              {!mobileSettings.folderPath && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleInitializeMobile}
                  disabled={isInitializingMobile}
                  className="w-full"
                >
                  <Folder className="h-4 w-4 mr-1.5" />
                  {isInitializingMobile ? "Setting up..." : "Initialize Folders"}
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="flex-1 px-3 py-2 rounded-md border bg-muted/50 text-sm truncate">
                  {currentPath || "No folder configured"}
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
              
              {/* Manual path entry toggle */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowManualPathInput(!showManualPathInput)}
                className="text-xs text-muted-foreground hover:text-foreground w-full justify-start px-1"
              >
                <MapPin className="h-3 w-3 mr-1.5" />
                {showManualPathInput ? "Hide manual path entry" : "Enter path manually"}
              </Button>
              
              {showManualPathInput && (
                <div className="space-y-2 p-3 rounded-lg border bg-muted/30">
                  <Label className="text-xs text-muted-foreground">
                    Enter full folder path (e.g. D:\MyData\Inventory or C:\Users\Name\Documents\Backup)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      value={manualDesktopPath}
                      onChange={(e) => setManualDesktopPath(e.target.value)}
                      placeholder="e.g. D:\MyData or /home/user/documents"
                      className="flex-1 h-9 text-sm font-mono"
                    />
                    <Button
                      variant="default"
                      size="sm"
                      onClick={async () => {
                        if (!manualDesktopPath.trim()) {
                          toast({ title: "Enter a folder path", variant: "destructive" });
                          return;
                        }
                        try {
                          setIsSelectingFolder(true);
                          const result = await autoSaveService.setFolderPathManually(manualDesktopPath.trim());
                          if (result) {
                            toast({
                              title: "Folder Set",
                              description: `Save location: ${result}`,
                            });
                            setShowManualPathInput(false);
                            setManualDesktopPath('');
                          }
                        } catch (error) {
                          toast({
                            title: "Invalid Path",
                            description: "Could not set folder. Make sure the path exists.",
                            variant: "destructive"
                          });
                        } finally {
                          setIsSelectingFolder(false);
                        }
                      }}
                      disabled={isSelectingFolder || !manualDesktopPath.trim()}
                      className="shrink-0"
                    >
                      <Save className="h-4 w-4 mr-1.5" />
                      Apply
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
          
        {/* Folder Structure Info */}
        {currentPath && (
          <div className="p-3 rounded-lg bg-muted/40 border">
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

        {/* Enable Toggle */}
        <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30">
          <div className="flex items-center gap-2">
            <Switch
              id="autosave-enabled"
              checked={currentEnabled}
              onCheckedChange={handleToggleEnabled}
              disabled={isDesktop && !settings.folderPath}
            />
            <Label htmlFor="autosave-enabled" className="text-sm font-medium cursor-pointer">
              Enable Auto-Save
            </Label>
          </div>
          {isDesktop && !settings.folderPath && (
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
              value={currentInterval}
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
            {formatLastSaveTime(currentLastSave)}
          </span>
        </div>

        {/* Save Now Button */}
        <Button
          onClick={handleSaveNow}
          disabled={isSaving || (isDesktop && !settings.folderPath)}
          className="w-full"
          variant={(isDesktop && settings.folderPath) || isMobile ? "default" : "outline"}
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
