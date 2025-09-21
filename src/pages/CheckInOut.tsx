import { useState } from "react";
import { PageLayout } from "@/components/ui/page-layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ActionCard } from "@/components/ui/action-card";
import { 
  PackagePlus, 
  PackageMinus, 
  Zap,
  Shield,
  Clock,
  Archive
} from "lucide-react";
import { ModernCheckInForm } from "@/components/checkin-out/ModernCheckInForm";
import { ModernCheckOutForm } from "@/components/checkin-out/ModernCheckOutForm";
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
        <Card className="card-modern bg-success/5 border-success/20">
          <div className="p-2xl">
            <ModernCheckInForm onTransactionComplete={(itemName, quantity) => handleTransactionComplete('checkin', itemName, quantity)} />
          </div>
        </Card>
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
        <Card className="card-modern bg-destructive/5 border-destructive/20">
          <div className="p-2xl">
            <ModernCheckOutForm onTransactionComplete={(itemName, quantity) => handleTransactionComplete('checkout', itemName, quantity)} />
          </div>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout 
      title="Inventory Transactions"
      descriptionTooltip="Manage your inventory with quick check-ins and check-outs. Track loaned items and maintain accurate stock levels."
      titleIcon={<Archive className="h-8 w-8 text-primary" />}
    >
      <div className="space-y-3xl">
        {/* Action Selection Cards */}
        <div className="grid lg:grid-cols-2 gap-lg max-w-5xl mx-auto">
          <ActionCard
            title="Check In"
            description="Return borrowed items back to inventory or add new stock to existing items"
            icon={PackagePlus}
            buttonText="Start Check In"
            badge="Return"
            badgeVariant="success"
            colorScheme="success"
            features={["Restore inventory levels", "Quick bulk operations"]}
            featureIcons={[Shield, Zap]}
            onClick={() => handleModeSelect('checkin')}
          />

          <ActionCard
            title="Check Out"
            description="Loan items temporarily or permanently remove them from inventory"
            icon={PackageMinus}
            buttonText="Start Check Out"
            badge="Loan"
            badgeVariant="error"
            colorScheme="error"
            features={["Track loan duration", "Instant availability updates"]}
            featureIcons={[Clock, Zap]}
            onClick={() => handleModeSelect('checkout')}
          />
        </div>

        {/* Status Footer */}
        <div className="max-w-2xl mx-auto">
          <Card className="card-glass">
            <div className="p-lg flex items-center justify-center gap-lg text-center">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
                <span className="text-caption">Real-time tracking active</span>
              </div>
              <div className="text-muted-foreground">•</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                <span className="text-caption">Search by Item ID or barcode</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
};

export default CheckInOut;