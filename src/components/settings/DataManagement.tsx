
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Trash2, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// All known localStorage keys used by the application
const ALL_DATA_KEYS = [
  // Inventory
  'inventory_items',
  'inventory_id_counter',
  // Logs
  'inventory_logs',
  // Categories & Brands
  'inventory_categories',
  'inventory_brands',
  // Locations
  'inventory_locations',
  // Multi-location
  'multi_location_item_templates',
  'multi_location_item_locations',
  'template_id_counter',
  'location_id_counter',
  // Checklist
  'checklist_sessions',
  'checklist_items',
  'discrepancy_reasons',
  'checklist_analytics',
  'checklist_session_id_counter',
  'checklist_item_id_counter',
  'discrepancy_reason_id_counter',
  // Audit
  'inventory_adjustments',
  'adjustment_id_counter',
  'log_id_counter',
  // Category prefixes & ID generation
  'category_prefixes',
  'id_generation_history',
  // SOP
  'sop_data',
  // Currency
  'currency_settings',
  // User
  'inventory_current_user',
  // Misc preferences
  'user_preferences',
  'app_settings',
];

const INVENTORY_KEYS = [
  'inventory_items',
  'inventory_id_counter',
  'multi_location_item_templates',
  'multi_location_item_locations',
  'template_id_counter',
  'location_id_counter',
  'inventory_categories',
  'inventory_brands',
  'inventory_locations',
  'category_prefixes',
  'id_generation_history',
];

const LOG_KEYS = [
  'inventory_logs',
  'inventory_adjustments',
  'log_id_counter',
  'adjustment_id_counter',
];

export const DataManagement = () => {
  const { toast } = useToast();

  const removeKeys = (keys: string[]) => {
    for (const key of keys) {
      localStorage.removeItem(key);
    }
  };

  const handleResetInventory = () => {
    try {
      removeKeys(INVENTORY_KEYS);
      toast({
        title: "Inventory Reset",
        description: "All inventory data has been cleared.",
        variant: "destructive"
      });
      setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      console.error('Error resetting inventory:', error);
      toast({
        title: "Reset Failed",
        description: "There was an error clearing the inventory data.",
        variant: "destructive"
      });
    }
  };

  const handleResetLogs = () => {
    try {
      removeKeys(LOG_KEYS);
      toast({
        title: "Logs Reset",
        description: "All activity logs have been cleared.",
        variant: "destructive"
      });
      setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      console.error('Error resetting logs:', error);
      toast({
        title: "Reset Failed",
        description: "There was an error clearing the activity logs.",
        variant: "destructive"
      });
    }
  };

  const handleResetAll = () => {
    try {
      removeKeys(ALL_DATA_KEYS);
      toast({
        title: "Complete Reset",
        description: "All data has been permanently cleared from the system.",
        variant: "destructive"
      });
      setTimeout(() => window.location.reload(), 500);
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
                  This will remove all inventory items, categories, brands, locations, and related data. This action cannot be undone.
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
                  This will remove all activity logs and audit records. This action cannot be undone.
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
                  This will remove ALL data from the system including inventory items, categories, brands, locations, activity logs, checklist data, SOPs, and user profile. This action cannot be undone.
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
  );
};
