
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, ClipboardList } from "lucide-react";
import { PageLayout } from "@/components/ui/page-layout";
import { AppLayout } from "@/components/navigation/AppLayout";
import { useLayoutData } from "@/hooks/useLayoutData";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ChecklistSession, ChecklistItem } from "@/types/database-checklist";
import { localChecklistService as checklistService } from "@/services/localStorage/localChecklistService";
import { SessionSelector } from "@/components/checklist/SessionSelector";
import { ModernChecklistHeader } from "@/components/checklist/ModernChecklistHeader";
import { ModernChecklistSearch } from "@/components/checklist/ModernChecklistSearch";
import { ModernChecklistGrid } from "@/components/checklist/ModernChecklistGrid";
import { LocationEditDialog } from "@/components/checklist/LocationEditDialog";
import { AddItemDuringAudit } from "@/components/AddItemDuringAudit";
import { locationService } from "@/services/cache/locationService";

const Checklist = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [subLocationFilter, setSubLocationFilter] = useState("all");
  const [currentSession, setCurrentSession] = useState<ChecklistSession | null>(null);
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingLocation, setEditingLocation] = useState<{
    item: ChecklistItem;
    isOpen: boolean;
  } | null>(null);
  const [isAddItemDialogOpen, setIsAddItemDialogOpen] = useState(false);
  const [isApplyChangesDialogOpen, setIsApplyChangesDialogOpen] = useState(false);
  const [isApplyingChanges, setIsApplyingChanges] = useState(false);
  const [allLocations, setAllLocations] = useState(locationService.getLocations());
  const { totalItems } = useLayoutData();
  const { toast } = useToast();

  // Subscribe to location changes
  useEffect(() => {
    const unsubscribe = locationService.subscribe(setAllLocations);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (currentSession) {
      loadSessionItems();
    }
  }, [currentSession]);

  const loadSessionItems = async () => {
    if (!currentSession) return;
    
    try {
      setLoading(true);
      const sessionItems = await checklistService.getSessionItems(currentSession.id);
      setItems(sessionItems);
    } catch (error) {
      console.error('Failed to load session items:', error);
      toast({
        title: "Error",
        description: "Failed to load checklist items",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSessionSelect = (session: ChecklistSession) => {
    setCurrentSession(session);
  };

  const handleBackToSessions = () => {
    setCurrentSession(null);
    setItems([]);
    setSearchTerm("");
    setStatusFilter("all");
    setLocationFilter("all");
    setSubLocationFilter("all");
  };

  // Filter items based on search term and filters
  const filteredItems = items.filter(item => {
    if (!searchTerm && statusFilter === "all" && locationFilter === "all" && subLocationFilter === "all") return true;
    
    const inventoryData = (item as any).inventory_items || {};
    const searchLower = searchTerm.toLowerCase();
    
    // Search filter
    const matchesSearch = !searchTerm || (
      inventoryData.name?.toLowerCase().includes(searchLower) ||
      inventoryData.part_number?.toLowerCase().includes(searchLower) ||
      item.location_name?.toLowerCase().includes(searchLower) ||
      inventoryData.description?.toLowerCase().includes(searchLower) ||
      inventoryData.brand?.toLowerCase().includes(searchLower)
    );

    // Status filter
    const matchesStatus = 
      statusFilter === "all" ||
      (statusFilter === "verified" && item.is_verified) ||
      (statusFilter === "pending" && !item.is_verified) ||
      (statusFilter === "discrepancy" && item.physical_count !== null && item.physical_count !== item.system_quantity);

    // Location filter
    const matchesLocation = 
      locationFilter === "all" || item.location_name === locationFilter;

    // Sub-location filter
    const matchesSubLocation = 
      subLocationFilter === "all" || 
      (inventoryData.sub_location && inventoryData.sub_location === subLocationFilter);

    return matchesSearch && matchesStatus && matchesLocation && matchesSubLocation;
  });

  const handlePhysicalCountChange = async (itemId: string, count: string) => {
    try {
      const physicalCount = parseInt(count) || 0;
      await checklistService.updatePhysicalCount(itemId, physicalCount);
      
      // Update local state instead of full reload to avoid loading state
      setItems(prevItems => 
        prevItems.map(item => 
          item.id === itemId 
            ? { ...item, physical_count: physicalCount }
            : item
        )
      );
    } catch (error) {
      console.error('Failed to update physical count:', error);
      toast({
        title: "Error",
        description: "Failed to update physical count",
        variant: "destructive"
      });
    }
  };

  const handleVerifyLocation = async (itemId: string, notes?: string, discrepancyReason?: string) => {
    try {
      await checklistService.verifyItem(itemId, notes, discrepancyReason);
      await loadSessionItems(); // Refresh data
      
      const item = items.find(i => i.id === itemId);
      const inventoryData = (item as any)?.inventory_items;
      
      toast({
        title: "Location Confirmed",
        description: `${inventoryData?.name || 'Item'} location verified at ${item?.location_name}`,
      });
    } catch (error) {
      console.error('Failed to verify location:', error);
      toast({
        title: "Error",
        description: "Failed to verify location",
        variant: "destructive"
      });
    }
  };

  const handleLocationUpdate = async (itemId: string, newLocation: string, newSubLocation?: string) => {
    try {
      await checklistService.updateItemLocation(itemId, newLocation, newSubLocation);
      await loadSessionItems(); // Refresh data
      
      const locationDisplay = newSubLocation 
        ? `${newLocation} › ${newSubLocation}` 
        : newLocation;
      
      toast({
        title: "Location Updated",
        description: `Item location updated to ${locationDisplay}`,
      });
    } catch (error) {
      console.error('Failed to update location:', error);
      toast({
        title: "Error",
        description: "Failed to update item location",
        variant: "destructive"
      });
    }
  };

  const handleLocationEdit = (item: ChecklistItem) => {
    setEditingLocation({ item, isOpen: true });
  };

  const handleUnverify = async (itemId: string) => {
    try {
      await checklistService.unverifyItem(itemId);
      await loadSessionItems(); // Refresh data
      
      const item = items.find(i => i.id === itemId);
      const inventoryData = (item as any)?.inventory_items;
      
      toast({
        title: "Item Unverified",
        description: `${inventoryData?.name || 'Item'} has been marked for re-verification`,
      });
    } catch (error) {
      console.error('Failed to unverify item:', error);
      toast({
        title: "Error",
        description: "Failed to unverify item",
        variant: "destructive"
      });
    }
  };

  const handleLocationEditUpdate = (newLocation: string, newSubLocation?: string) => {
    if (editingLocation?.item) {
      handleLocationUpdate(editingLocation.item.id, newLocation, newSubLocation);
      setEditingLocation(null);
    }
  };

  const handleCompleteSession = async () => {
    if (!currentSession) return;
    
    try {
      await checklistService.completeSession(currentSession.id);
      toast({
        title: "Session Completed",
        description: "Checklist session has been marked as completed"
      });
      handleBackToSessions();
    } catch (error) {
      console.error('Failed to complete session:', error);
      toast({
        title: "Error",
        description: "Failed to complete session",
        variant: "destructive"
      });
    }
  };

  const handleAddNewItem = () => {
    setIsAddItemDialogOpen(true);
  };

  const handleItemAdded = async (inventoryItemId: number, physicalCount: number, location: string, subLocation?: string) => {
    if (!currentSession) return;

    try {
      // Add the new inventory item to the checklist session
      await checklistService.addItemToSession(
        currentSession.id, 
        inventoryItemId, 
        physicalCount,
        location,
        subLocation
      );

      // Refresh the session items to show the new item
      await loadSessionItems();

      toast({
        title: "Item Added to Audit",
        description: "New item has been added to inventory and verified in this session.",
      });
    } catch (error) {
      console.error('Failed to add item to session:', error);
      toast({
        title: "Error",
        description: "Failed to add item to checklist session",
        variant: "destructive"
      });
    }
  };

  const handleApplyChanges = () => {
    setIsApplyChangesDialogOpen(true);
  };

  const confirmApplyChanges = async () => {
    if (!currentSession) return;

    try {
      setIsApplyingChanges(true);
      
      const result = await checklistService.applyAuditChanges(currentSession.id);
      
      setIsApplyChangesDialogOpen(false);

      if (result.errors.length > 0) {
        toast({
          title: "Changes Applied with Errors",
          description: `Applied ${result.appliedCount} changes, skipped ${result.skippedCount}. ${result.errors.length} errors occurred.`,
          variant: "destructive"
        });
        console.error('Apply changes errors:', result.errors);
      } else {
        toast({
          title: "Inventory Updated Successfully",
          description: `Applied ${result.appliedCount} changes to inventory. ${result.skippedCount} items were skipped (no discrepancies or not verified). All changes have been logged.`,
        });
      }

      // Reload session items to refresh the view
      await loadSessionItems();
      
    } catch (error) {
      console.error('Failed to apply audit changes:', error);
      toast({
        title: "Error",
        description: "Failed to apply audit changes to inventory",
        variant: "destructive"
      });
      setIsApplyChangesDialogOpen(false);
    } finally {
      setIsApplyingChanges(false);
    }
  };

  const getVerifiedLocations = () => items.filter(item => item.is_verified).length;
  const getTotalLocations = () => items.length;
  const getDiscrepancyCount = () => items.filter(item => 
    item.is_verified && 
    item.physical_count !== undefined && 
    item.discrepancy_amount !== 0
  ).length;

  // Get locations with their sub-locations for the search component
  const locationsWithSubLocations = allLocations.map(location => ({
    name: location.name,
    subLocations: location.subLocations
  }));

  // Get unique locations from items for other uses
  const uniqueLocations = Array.from(new Set(items.map(item => item.location_name).filter(Boolean))).sort();

  // Get unique sub-locations from location service
  const uniqueSubLocations = Array.from(new Set(allLocations.flatMap(location => location.subLocations))).sort();

  // Calculate stats for search component
  const statsOverview = {
    total: items.length,
    verified: items.filter(item => item.is_verified).length,
    pending: items.filter(item => !item.is_verified).length,
    discrepancies: items.filter(item => 
      item.physical_count !== null && item.physical_count !== item.system_quantity
    ).length
  };

  // Show session selector if no session is selected
  if (!currentSession) {
    return (
      <PageLayout 
        title="Inventory Checklist"
        description="Select or create a checklist session to begin auditing"
        titleIcon={<ClipboardList className="h-8 w-8 text-primary" />}
      >
        <SessionSelector onSessionSelect={handleSessionSelect} />
      </PageLayout>
    );
  }

  return (
    <AppLayout totalItems={totalItems}>
      {/* Modern Header */}
              <ModernChecklistHeader 
                currentSession={currentSession}
                verifiedCount={getVerifiedLocations()}
                totalCount={getTotalLocations()}
                discrepancyCount={getDiscrepancyCount()}
                onBackToSessions={handleBackToSessions}
                onCompleteSession={handleCompleteSession}
                onAddNewItem={handleAddNewItem}
                onApplyChanges={handleApplyChanges}
                readonly={currentSession.status === 'completed'}
              />

      <div className="container mx-auto px-4 py-6 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="glass-effect rounded-lg p-2xl flex items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="heading-lg">Loading checklist items...</span>
            </div>
          </div>
        ) : (
          <>
            {/* Modern Search and Filters */}
            <ModernChecklistSearch 
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              locationFilter={locationFilter}
              onLocationFilterChange={setLocationFilter}
              subLocationFilter={subLocationFilter}
              onSubLocationFilterChange={setSubLocationFilter}
              locations={locationsWithSubLocations}
              statsOverview={statsOverview}
            />
            
            {/* Modern Grid Layout */}
            <ModernChecklistGrid 
              items={filteredItems}
              onPhysicalCountChange={handlePhysicalCountChange}
              onVerifyLocation={handleVerifyLocation}
              onLocationEdit={handleLocationEdit}
              onUnverify={handleUnverify}
              readonly={currentSession.status === 'completed'}
            />
          </>
        )}
      </div>

      {/* Location Edit Dialog */}
      {editingLocation && (
        <LocationEditDialog
          isOpen={editingLocation.isOpen}
          onOpenChange={(open) => setEditingLocation(open ? editingLocation : null)}
          item={editingLocation.item}
          currentLocation={editingLocation.item.location_name}
          currentSubLocation={(editingLocation.item as any).inventory_items?.sub_location || ""}
          availableLocations={uniqueLocations}
          availableSubLocations={uniqueSubLocations}
          onLocationUpdate={handleLocationEditUpdate}
        />
      )}

      {/* Add Item During Audit Dialog */}
      <AddItemDuringAudit
        open={isAddItemDialogOpen}
        onOpenChange={setIsAddItemDialogOpen}
        onItemAdded={handleItemAdded}
        prefilledLocation={locationFilter !== 'all' ? locationFilter : ""}
        prefilledSubLocation={subLocationFilter !== 'all' ? subLocationFilter : ""}
      />

      {/* Apply Changes Confirmation Dialog */}
      <AlertDialog open={isApplyChangesDialogOpen} onOpenChange={setIsApplyChangesDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apply Audit Changes to Inventory?</AlertDialogTitle>
            <AlertDialogDescription>
              This will update the inventory quantities based on the physical counts from this audit session.
              <br /><br />
              <strong>{getDiscrepancyCount()} item(s)</strong> with discrepancies will be updated.
              <br /><br />
              All changes will be recorded in detail including:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Inventory adjustments with old and new quantities</li>
                <li>Activity logs for each change</li>
                <li>Discrepancy reasons and notes</li>
                <li>Who verified and when</li>
              </ul>
              <br />
              This action cannot be undone automatically, but all changes are tracked.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isApplyingChanges}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmApplyChanges}
              disabled={isApplyingChanges}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
            >
              {isApplyingChanges ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Applying Changes...
                </>
              ) : (
                'Apply Changes'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default Checklist;
