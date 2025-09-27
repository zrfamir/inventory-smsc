import { useState } from "react";
import { PageLayout } from "@/components/ui/page-layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  PackagePlus, 
  PackageMinus, 
  Archive
} from "lucide-react";
import { ModernCheckInForm } from "@/components/checkin-out/ModernCheckInForm";
import { ModernCheckOutForm } from "@/components/checkin-out/ModernCheckOutForm";
import { EnhancedActionSelector } from "@/components/checkin-out/EnhancedActionSelector";
import { QuickActionsPanel } from "@/components/checkin-out/QuickActionsPanel";
import { LiveInventoryPanel } from "@/components/checkin-out/LiveInventoryPanel";
import { useToast } from "@/hooks/use-toast";

type ActionMode = 'selector' | 'checkin' | 'checkout';

const CheckInOut = () => {
  const [activeMode, setActiveMode] = useState<ActionMode>('selector');
  const { toast } = useToast();

  const handleTransactionComplete = (type: 'checkin' | 'checkout', itemName: string, quantity: number) => {
    toast({
      title: `${type === 'checkin' ? 'Check In' : 'Check Out'} Complete`,
      description: `${quantity} units of ${itemName} ${type === 'checkin' ? 'returned to' : 'removed from'} inventory.`,
    });
    
    // Return to selector after successful transaction
    setTimeout(() => {
      setActiveMode('selector');
    }, 2000);
  };

  const handleModeSelect = (mode: ActionMode) => {
    setActiveMode(mode);
  };

  const handleBackToSelector = () => {
    setActiveMode('selector');
  };

  if (activeMode === 'checkin') {
    return (
      <PageLayout
        title="Check In Items"
        titleIcon={<div className="p-2 bg-success/10 rounded-lg"><PackagePlus className="h-6 w-6 text-success" /></div>}
        headerActions={
          <Button 
            variant="ghost" 
            onClick={handleBackToSelector}
            className="text-muted-foreground hover:text-foreground"
          >
            ← Back to Selection
          </Button>
        }
      >
        <div className="flex gap-lg min-h-[calc(100vh-200px)]">
          {/* Left Panel */}
          <div className="w-80 flex-shrink-0 hidden lg:block">
            <QuickActionsPanel onModeSelect={handleModeSelect} activeMode={activeMode} />
          </div>
          
          {/* Main Content */}
          <div className="flex-1">
            <Card className="card-modern bg-success/5 border-success/20">
              <div className="p-2xl">
                <ModernCheckInForm onTransactionComplete={(itemName, quantity) => handleTransactionComplete('checkin', itemName, quantity)} />
              </div>
            </Card>
          </div>
          
          {/* Right Panel */}
          <div className="w-80 flex-shrink-0 hidden xl:block">
            <LiveInventoryPanel />
          </div>
        </div>
      </PageLayout>
    );
  }

  if (activeMode === 'checkout') {
    return (
      <PageLayout
        title="Check Out Items"
        titleIcon={<div className="p-2 bg-destructive/10 rounded-lg"><PackageMinus className="h-6 w-6 text-destructive" /></div>}
        headerActions={
          <Button 
            variant="ghost" 
            onClick={handleBackToSelector}
            className="text-muted-foreground hover:text-foreground"
          >
            ← Back to Selection
          </Button>
        }
      >
        <div className="flex gap-lg min-h-[calc(100vh-200px)]">
          {/* Left Panel */}
          <div className="w-80 flex-shrink-0 hidden lg:block">
            <QuickActionsPanel onModeSelect={handleModeSelect} activeMode={activeMode} />
          </div>
          
          {/* Main Content */}
          <div className="flex-1">
            <Card className="card-modern bg-destructive/5 border-destructive/20">
              <div className="p-2xl">
                <ModernCheckOutForm onTransactionComplete={(itemName, quantity) => handleTransactionComplete('checkout', itemName, quantity)} />
              </div>
            </Card>
          </div>
          
          {/* Right Panel */}
          <div className="w-80 flex-shrink-0 hidden xl:block">
            <LiveInventoryPanel />
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout 
      title="Inventory Transactions"
      descriptionTooltip="Manage your inventory with quick check-ins and check-outs. Track loaned items and maintain accurate stock levels."
      titleIcon={<Archive className="h-8 w-8 text-primary" />}
    >
      <div className="flex gap-lg min-h-[calc(100vh-200px)]">
        {/* Left Panel - Quick Actions */}
        <div className="w-80 flex-shrink-0 hidden lg:block">
          <QuickActionsPanel onModeSelect={handleModeSelect} activeMode={activeMode} />
        </div>
        
        {/* Main Content Area */}
        <div className="flex-1">
          <EnhancedActionSelector onModeSelect={handleModeSelect} />
        </div>
        
        {/* Right Panel - Live Inventory */}
        <div className="w-80 flex-shrink-0 hidden xl:block">
          <LiveInventoryPanel />
        </div>
      </div>
    </PageLayout>
  );
};

export default CheckInOut;