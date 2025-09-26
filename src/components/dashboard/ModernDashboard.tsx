import { AppLayout } from "@/components/navigation/AppLayout";
import { DashboardLoading } from "./DashboardLoading";
import { DashboardContent } from "./DashboardContent";
import { RightPanel } from "./RightPanel";
import { CheckInOutDialog } from "@/components/CheckInOutDialog";
import { EmptyStateGuide } from "@/components/EmptyStateGuide";
import { DesktopKeyboardShortcuts } from "@/components/desktop/DesktopKeyboardShortcuts";

import { useAppInitialization } from "@/hooks/useAppInitialization";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { useInventoryFilters } from "@/hooks/useInventoryFilters";
import { useDashboardActions } from "@/hooks/useDashboardActions";
import { type InventoryItem } from "@/services/inventoryDataService";

export const ModernDashboard = () => {
  const { isInitialized, isLoading, error } = useAppInitialization();
  
  const { data: inventoryData } = useUnifiedInventoryData({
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
    checkInOutAction
  } = useDashboardActions();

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
        {/* Three-column layout with better space utilization */}
        <div className="flex min-h-screen bg-gradient-to-br from-background via-background to-card/30">
          {/* Main Content Area */}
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
          />
          
          {/* Right Panel - Hidden on mobile, shown on larger screens */}
          <div className="hidden xl:block border-l border-border/50 bg-background/80 backdrop-blur-sm">
            <RightPanel />
          </div>
        </div>

        <CheckInOutDialog
          open={showCheckInOutDialog}
          onOpenChange={setShowCheckInOutDialog}
          item={checkInOutItem}
          action={checkInOutAction}
        />
      </AppLayout>
    </>
  );
};