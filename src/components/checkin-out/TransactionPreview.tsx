import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Package,
  User,
  MapPin,
  Hash,
  Calendar,
  ArrowRight,
  Eye,
  Info
} from "lucide-react";

interface InventoryItem {
  id: number;
  itemId: string;
  name: string;
  partNumber?: string;
  brand?: string;
  category: string;
  quantity: number;
  location: string;
  subLocation?: string;
  description?: string;
}

interface TransactionPreviewProps {
  item: InventoryItem | null;
  transactionType: 'checkin' | 'checkout';
  quantity: number;
  user: string;
  reason: string;
  newLocation?: string;
  newSubLocation?: string;
}

export const TransactionPreview = ({ 
  item, 
  transactionType, 
  quantity, 
  user, 
  reason, 
  newLocation, 
  newSubLocation 
}: TransactionPreviewProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!item) {
    return (
      <Card className="card-modern border-dashed border-2">
        <div className="p-xl text-center">
          <Eye className="h-12 w-12 mx-auto mb-md text-muted-foreground opacity-50" />
          <h3 className="heading-tertiary text-muted-foreground mb-sm">Transaction Preview</h3>
          <p className="text-body text-muted-foreground">
            Select an item to see a preview of your transaction
          </p>
        </div>
      </Card>
    );
  }

  const newQuantity = transactionType === 'checkin' 
    ? item.quantity + (quantity || 0)
    : item.quantity - (quantity || 0);

  const finalLocation = newLocation || item.location;
  const finalSubLocation = newSubLocation || item.subLocation;

  return (
    <Card className="card-modern border-2 border-primary/20 bg-primary/5">
      <div className="p-lg">
        <div className="flex items-center gap-2 mb-lg">
          <div className={`p-2 rounded-lg ${
            transactionType === 'checkin' ? 'bg-success/10' : 'bg-destructive/10'
          }`}>
            <Package className={`h-5 w-5 ${
              transactionType === 'checkin' ? 'text-success' : 'text-destructive'
            }`} />
          </div>
          <div>
            <h3 className="heading-tertiary">Transaction Preview</h3>
            <p className="text-caption text-muted-foreground">
              {currentTime.toLocaleTimeString()}
            </p>
          </div>
          <Badge 
            variant="secondary" 
            className={`ml-auto ${
              transactionType === 'checkin' 
                ? 'bg-success/10 text-success border-success/20' 
                : 'bg-destructive/10 text-destructive border-destructive/20'
            }`}
          >
            {transactionType === 'checkin' ? 'Check In' : 'Check Out'}
          </Badge>
        </div>

        {/* Item Details */}
        <div className="space-y-md">
          <div>
            <h4 className="text-body font-medium mb-sm">{item.name}</h4>
            <div className="grid grid-cols-2 gap-sm text-caption">
              <div className="flex items-center gap-1">
                <Hash className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">ID:</span>
                <span>{item.itemId}</span>
              </div>
              {item.partNumber && (
                <div className="flex items-center gap-1">
                  <Package className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">P/N:</span>
                  <span>{item.partNumber}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Quantity Change */}
          <div className="space-y-sm">
            <h5 className="text-body font-medium">Quantity Impact</h5>
            <div className="flex items-center justify-between p-sm rounded-lg bg-muted/50">
              <div className="text-center">
                <div className="text-body font-medium">{item.quantity}</div>
                <div className="text-caption text-muted-foreground">Current</div>
              </div>
              <div className="flex items-center gap-2">
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <div className={`px-2 py-1 rounded text-caption font-medium ${
                  transactionType === 'checkin' ? 'text-success' : 'text-destructive'
                }`}>
                  {transactionType === 'checkin' ? '+' : '-'}{quantity || 0}
                </div>
              </div>
              <div className="text-center">
                <div className={`text-body font-medium ${
                  newQuantity < 0 ? 'text-destructive' : 
                  newQuantity === 0 ? 'text-warning' : 'text-success'
                }`}>
                  {newQuantity}
                </div>
                <div className="text-caption text-muted-foreground">New</div>
              </div>
            </div>
            {newQuantity < 0 && (
              <div className="flex items-center gap-2 p-sm bg-destructive/10 rounded-lg">
                <Info className="h-4 w-4 text-destructive" />
                <span className="text-caption text-destructive">
                  Warning: Insufficient stock available
                </span>
              </div>
            )}
          </div>

          <Separator />

          {/* Location Info */}
          <div className="space-y-sm">
            <h5 className="text-body font-medium">Location</h5>
            {transactionType === 'checkin' && (newLocation || newSubLocation) ? (
              <div className="flex items-center justify-between p-sm rounded-lg bg-muted/50">
                <div className="text-center">
                  <div className="text-caption text-muted-foreground">From</div>
                  <div className="text-body">
                    {item.location}
                    {item.subLocation && ` - ${item.subLocation}`}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <div className="text-center">
                  <div className="text-caption text-muted-foreground">To</div>
                  <div className="text-body">
                    {finalLocation}
                    {finalSubLocation && ` - ${finalSubLocation}`}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-sm rounded-lg bg-muted/50">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-body">
                  {finalLocation}
                  {finalSubLocation && ` - ${finalSubLocation}`}
                </span>
              </div>
            )}
          </div>

          {/* Transaction Details */}
          {(user || reason) && (
            <>
              <Separator />
              <div className="space-y-sm">
                <h5 className="text-body font-medium">Transaction Details</h5>
                {user && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-caption text-muted-foreground">User:</span>
                    <span className="text-body">{user}</span>
                  </div>
                )}
                {reason && (
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <span className="text-caption text-muted-foreground">Reason:</span>
                      <p className="text-body">{reason}</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
};