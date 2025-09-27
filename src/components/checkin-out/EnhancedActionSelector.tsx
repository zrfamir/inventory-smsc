import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  PackagePlus, 
  PackageMinus, 
  Zap,
  Shield,
  Clock,
  ArrowRight,
  TrendingUp,
  TrendingDown
} from "lucide-react";

type ActionMode = 'selector' | 'checkin' | 'checkout';

interface EnhancedActionSelectorProps {
  onModeSelect: (mode: ActionMode) => void;
}

export const EnhancedActionSelector = ({ onModeSelect }: EnhancedActionSelectorProps) => {
  return (
    <div className="space-y-2xl">
      {/* Hero Section */}
      <div className="text-center space-y-md max-w-2xl mx-auto">
        <h1 className="heading-primary">Inventory Transactions</h1>
        <p className="text-body-large text-muted-foreground">
          Efficiently manage your inventory with streamlined check-in and check-out processes. 
          Track all transactions in real-time with detailed logging.
        </p>
      </div>

      {/* Enhanced Action Cards */}
      <div className="grid lg:grid-cols-2 gap-lg max-w-4xl mx-auto">
        {/* Check In Card */}
        <Card className="card-modern group hover:shadow-lg transition-all duration-300 hover:scale-[1.02] bg-gradient-to-br from-success/5 to-success/10 border-success/20">
          <div className="p-xl space-y-lg">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-md">
                <div className="p-3 bg-success/10 rounded-xl">
                  <PackagePlus className="h-8 w-8 text-success" />
                </div>
                <div>
                  <h2 className="heading-secondary">Check In Items</h2>
                  <Badge variant="secondary" className="bg-success/10 text-success border-success/20 mt-1">
                    Return
                  </Badge>
                </div>
              </div>
              <TrendingUp className="h-6 w-6 text-success/60" />
            </div>

            {/* Description */}
            <p className="text-body text-muted-foreground">
              Return borrowed items back to inventory or add new stock to existing items. 
              Perfect for processing returns and restocking operations.
            </p>

            {/* Features */}
            <div className="space-y-sm">
              <div className="flex items-center gap-sm">
                <Shield className="h-4 w-4 text-success" />
                <span className="text-body">Restore inventory levels instantly</span>
              </div>
              <div className="flex items-center gap-sm">
                <Zap className="h-4 w-4 text-success" />
                <span className="text-body">Quick bulk operations</span>
              </div>
              <div className="flex items-center gap-sm">
                <Clock className="h-4 w-4 text-success" />
                <span className="text-body">Real-time tracking & logging</span>
              </div>
            </div>

            {/* Action Button */}
            <Button 
              onClick={() => onModeSelect('checkin')}
              className="w-full bg-success hover:bg-success/90 text-white group/btn"
              size="lg"
            >
              <span>Start Check In Process</span>
              <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </div>
        </Card>

        {/* Check Out Card */}
        <Card className="card-modern group hover:shadow-lg transition-all duration-300 hover:scale-[1.02] bg-gradient-to-br from-destructive/5 to-destructive/10 border-destructive/20">
          <div className="p-xl space-y-lg">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-md">
                <div className="p-3 bg-destructive/10 rounded-xl">
                  <PackageMinus className="h-8 w-8 text-destructive" />
                </div>
                <div>
                  <h2 className="heading-secondary">Check Out Items</h2>
                  <Badge variant="secondary" className="bg-destructive/10 text-destructive border-destructive/20 mt-1">
                    Loan
                  </Badge>
                </div>
              </div>
              <TrendingDown className="h-6 w-6 text-destructive/60" />
            </div>

            {/* Description */}
            <p className="text-body text-muted-foreground">
              Loan items temporarily or permanently remove them from inventory. 
              Ideal for equipment loans and permanent allocations.
            </p>

            {/* Features */}
            <div className="space-y-sm">
              <div className="flex items-center gap-sm">
                <Clock className="h-4 w-4 text-destructive" />
                <span className="text-body">Track loan duration & returns</span>
              </div>
              <div className="flex items-center gap-sm">
                <Zap className="h-4 w-4 text-destructive" />
                <span className="text-body">Instant availability updates</span>
              </div>
              <div className="flex items-center gap-sm">
                <Shield className="h-4 w-4 text-destructive" />
                <span className="text-body">Comprehensive audit trail</span>
              </div>
            </div>

            {/* Action Button */}
            <Button 
              onClick={() => onModeSelect('checkout')}
              className="w-full bg-destructive hover:bg-destructive/90 text-white group/btn"
              size="lg"
            >
              <span>Start Check Out Process</span>
              <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Status Footer */}
      <div className="max-w-3xl mx-auto">
        <Card className="card-glass">
          <div className="p-lg">
            <div className="flex flex-wrap items-center justify-center gap-xl text-center">
              <div className="flex items-center gap-sm">
                <div className="w-3 h-3 rounded-full bg-success animate-pulse"></div>
                <span className="text-body">Real-time tracking active</span>
              </div>
              <div className="text-muted-foreground hidden sm:block">•</div>
              <div className="flex items-center gap-sm">
                <div className="w-3 h-3 rounded-full bg-primary animate-pulse"></div>
                <span className="text-body">Search by Item ID or barcode</span>
              </div>
              <div className="text-muted-foreground hidden sm:block">•</div>
              <div className="flex items-center gap-sm">
                <div className="w-3 h-3 rounded-full bg-accent animate-pulse"></div>
                <span className="text-body">Automatic inventory updates</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};