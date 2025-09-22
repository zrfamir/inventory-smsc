
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Trash2, RotateCcw, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { inventoryDataService } from "@/services/inventoryDataService";
import { inventoryLogService } from "@/services";

export const DataManagement = () => {
  const { toast } = useToast();
  
  const [showAdvanced, setShowAdvanced] = useState(() => {
    const stored = localStorage.getItem('showAdvanced');
    return stored ? JSON.parse(stored) : false;
  });

  useEffect(() => {
    localStorage.setItem('showAdvanced', JSON.stringify(showAdvanced));
  }, [showAdvanced]);

  const handleResetInventory = async () => {
    try {
      // Clear all items from local storage and cache
      const items = inventoryDataService.getAllItems();
      for (const item of items) {
        await inventoryDataService.deleteItem(item.id);
      }
      toast({
        title: "Inventory Reset",
        description: "All inventory data has been cleared.",
        variant: "destructive"
      });
    } catch (error) {
      console.error('Error resetting inventory:', error);
      toast({
        title: "Reset Failed",
        description: "There was an error clearing the inventory data.",
        variant: "destructive"
      });
    }
  };

  const handleResetLogs = async () => {
    try {
      await inventoryLogService.resetLogs();
      toast({
        title: "Logs Reset",
        description: "All activity logs have been permanently deleted from the database.",
        variant: "destructive"
      });
    } catch (error) {
      console.error('Error resetting logs:', error);
      toast({
        title: "Reset Failed",
        description: error instanceof Error ? error.message : "There was an error clearing the activity logs.",
        variant: "destructive"
      });
    }
  };

  const handleResetAll = async () => {
    try {
      await handleResetInventory();
      await inventoryLogService.resetLogs();
      toast({
        title: "Complete Reset",
        description: "All data has been permanently cleared from the system.",
        variant: "destructive"
      });
    } catch (error) {
      console.error('Error resetting all data:', error);
      toast({
        title: "Reset Failed",
        description: "There was an error clearing all data.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Advanced Mode Toggle */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-accent" />
            <span>Advanced Settings</span>
          </CardTitle>
          <CardDescription>
            Enable advanced features and options throughout the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="advanced-mode" className="text-base">
                Advanced Mode
              </Label>
              <p className="text-sm text-muted-foreground">
                Enable advanced features like edit modes and additional controls
              </p>
            </div>
            <Switch
              id="advanced-mode"
              checked={showAdvanced}
              onCheckedChange={setShowAdvanced}
            />
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <RotateCcw className="h-5 w-5 text-accent" />
            <span>Data Management</span>
          </CardTitle>
          <CardDescription>
            Reset or clear data from the inventory system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="border-orange-500 text-orange-500 hover:bg-orange-50">
                <Trash2 className="h-4 w-4 mr-2" />
                Reset Inventory
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset Inventory Data</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove all inventory items. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetInventory} className="bg-orange-500 hover:bg-orange-600">
                  Reset Inventory
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="border-orange-500 text-orange-500 hover:bg-orange-50">
                <Trash2 className="h-4 w-4 mr-2" />
                Reset Logs
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset Activity Logs</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove all activity logs. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetLogs} className="bg-orange-500 hover:bg-orange-600">
                  Reset Logs
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Reset All Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset All Data</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove ALL data from the system including inventory items and activity logs. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetAll} className="bg-red-500 hover:bg-red-600">
                  Reset Everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
    </div>
  );
};
