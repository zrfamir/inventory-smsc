
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, AlertTriangle } from "lucide-react";
import { InventoryItem } from "@/types/checklist";

interface ChecklistProgressOverviewProps {
  items: InventoryItem[];
}

const ChecklistProgressOverview = ({ items }: ChecklistProgressOverviewProps) => {
  const getTotalItems = () => items.length;
  const getVerifiedLocations = () => items.reduce((acc, item) => 
    acc + item.stockLocations.filter(loc => loc.isVerified).length, 0
  );
  const getTotalLocations = () => items.reduce((acc, item) => acc + item.stockLocations.length, 0);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-sm text-muted-foreground">Total Items</p>
              <p className="text-2xl font-bold text-foreground">{getTotalItems()}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            <div>
              <p className="text-sm text-muted-foreground">Locations to Check</p>
              <p className="text-2xl font-bold text-foreground">{getTotalLocations() - getVerifiedLocations()}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-sm text-muted-foreground">Completion</p>
              <p className="text-2xl font-bold text-foreground">
                {getTotalLocations() > 0 ? Math.round((getVerifiedLocations() / getTotalLocations()) * 100) : 0}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ChecklistProgressOverview;
