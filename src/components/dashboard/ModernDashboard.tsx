import { AppLayout } from "@/components/navigation/AppLayout";
import { DashboardLoading } from "./DashboardLoading";
import { DashboardContent } from "./DashboardContent";
import { CheckInOutDialog } from "@/components/CheckInOutDialog";
import { EmptyStateGuide } from "@/components/EmptyStateGuide";
import { DesktopKeyboardShortcuts } from "@/components/desktop/DesktopKeyboardShortcuts";
import { DesktopStatusBar } from "@/components/desktop/DesktopStatusBar";
import { useAppInitialization } from "@/hooks/useAppInitialization";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { useInventoryFilters } from "@/hooks/useInventoryFilters";
import { useDashboardActions } from "@/hooks/useDashboardActions";
import { type InventoryItem } from "@/services/inventoryDataService";

export const ModernDashboard = () => {
  const { isInitialized, isLoading, error } = useAppInitialization();
  
  const { data: inventoryData, updateItem, deleteItem } = useUnifiedInventoryData({
    autoRefresh: true,
    refreshInterval: 60000,
    showToasts: false
  });

  const {
    searchTerm,
    setSearchTerm,
    selectedLocation,
    selectedSubLocation,
    setSelectedSubLocation,
    selectedCategory,
    setSelectedCategory,
    selectedBrand,
    setSelectedBrand,
    showFilters,
    setShowFilters,
    filteredData,
    handleLocationChange,
    handleClearFilters
  } = useInventoryFilters({ data: inventoryData });

  const {
    showCheckInOutDialog,
    setShowCheckInOutDialog,
    checkInOutItem,
    checkInOutAction,
    handleEditItem
  } = useDashboardActions();

  // Handle update and delete operations
  const handleUpdateItem = async (item: InventoryItem) => {
    return updateItem(item);
  };

  const handleDeleteItem = async (itemId: string) => {
    return deleteItem(parseInt(itemId, 10));
  };

  if (isLoading) {
    return <DashboardLoading error={error} />;
  }

  // Show empty state guide if no data exists
  if (inventoryData.length === 0) {
    return (
      <AppLayout 
        totalItems={0}
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <EmptyStateGuide />
        </div>
      </AppLayout>
    );
  }

  return (
    <>
      <DesktopKeyboardShortcuts />
      <AppLayout 
        totalItems={inventoryData.length}
      >
        <div className="pb-6">
          <DashboardContent
            inventoryData={inventoryData}
            filteredData={filteredData}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedLocation={selectedLocation}
            onLocationChange={handleLocationChange}
            selectedSubLocation={selectedSubLocation}
            onSubLocationChange={setSelectedSubLocation}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedBrand={selectedBrand}
            onBrandChange={setSelectedBrand}
            showFilters={showFilters}
            onToggleFilters={() => setShowFilters(!showFilters)}
            onClearFilters={handleClearFilters}
            onEditItem={handleEditItem}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
          />
        </div>

        <CheckInOutDialog
          open={showCheckInOutDialog}
          onOpenChange={setShowCheckInOutDialog}
          item={checkInOutItem}
          action={checkInOutAction}
        />
      </AppLayout>
      <DesktopStatusBar />
    </>
  );
};