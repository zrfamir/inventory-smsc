import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  PackagePlus, 
  PackageMinus, 
  Search,
  Clock,
  User,
  MapPin,
  Package,
  Zap,
  History,
  TrendingUp
} from "lucide-react";

type ActionMode = 'selector' | 'checkin' | 'checkout';

interface QuickActionsProps {
  onModeSelect: (mode: ActionMode) => void;
  activeMode: ActionMode;
}

export const QuickActionsPanel = ({ onModeSelect, activeMode }: QuickActionsProps) => {
  const [todayStats, setTodayStats] = useState({
    checkIns: 0,
    checkOuts: 0,
    totalTransactions: 0
  });

  useEffect(() => {
    // Load today's stats - this would be from your log service
    // For now, using mock data
    setTodayStats({
      checkIns: 12,
      checkOuts: 8,
      totalTransactions: 20
    });
  }, []);

  const quickActions = [
    {
      id: 'checkin',
      title: 'Quick Check In',
      description: 'Return items to inventory',
      icon: PackagePlus,
      color: 'success',
      shortcut: 'Ctrl + I',
      action: () => onModeSelect('checkin')
    },
    {
      id: 'checkout', 
      title: 'Quick Check Out',
      description: 'Loan items from inventory',
      icon: PackageMinus,
      color: 'destructive',
      shortcut: 'Ctrl + O',
      action: () => onModeSelect('checkout')
    }
  ];

  const recentShortcuts = [
    { icon: Search, label: 'Find Item', description: 'Search inventory' },
    { icon: History, label: 'Recent Items', description: 'Last 10 transactions' },
    { icon: User, label: 'User Lookup', description: 'Find by user' },
    { icon: MapPin, label: 'Location Filter', description: 'Filter by location' }
  ];

  return (
    <div className="space-y-lg">
      {/* Today's Summary */}
      <Card className="card-modern">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="heading-tertiary">Today's Activity</h3>
          </div>
          <div className="space-y-sm">
            <div className="flex justify-between items-center">
              <span className="text-body text-muted-foreground">Check-ins</span>
              <Badge variant="secondary" className="bg-success/10 text-success">
                {todayStats.checkIns}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-body text-muted-foreground">Check-outs</span>
              <Badge variant="secondary" className="bg-destructive/10 text-destructive">
                {todayStats.checkOuts}
              </Badge>
            </div>
            <div className="flex justify-between items-center pt-sm border-t">
              <span className="text-body font-medium">Total</span>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {todayStats.totalTransactions}
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="card-modern">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <Zap className="h-5 w-5 text-primary" />
            <h3 className="heading-tertiary">Quick Actions</h3>
          </div>
          <div className="space-y-sm">
            {quickActions.map((action) => (
              <Button
                key={action.id}
                variant={activeMode === action.id ? "default" : "ghost"}
                className={`w-full justify-start h-auto p-md ${
                  activeMode === action.id ? 'bg-primary text-primary-foreground' : ''
                }`}
                onClick={action.action}
              >
                <div className="flex items-center gap-sm w-full">
                  <div className={`p-2 rounded-lg ${
                    action.color === 'success' ? 'bg-success/10' : 'bg-destructive/10'
                  }`}>
                    <action.icon className={`h-4 w-4 ${
                      action.color === 'success' ? 'text-success' : 'text-destructive'
                    }`} />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-body font-medium">{action.title}</div>
                    <div className="text-caption text-muted-foreground">{action.description}</div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {action.shortcut}
                  </Badge>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* Recent Shortcuts */}
      <Card className="card-modern">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <Clock className="h-5 w-5 text-primary" />
            <h3 className="heading-tertiary">Quick Access</h3>
          </div>
          <div className="space-y-xs">
            {recentShortcuts.map((shortcut, index) => (
              <Button
                key={index}
                variant="ghost"
                className="w-full justify-start h-auto p-sm text-left"
              >
                <shortcut.icon className="h-4 w-4 text-muted-foreground mr-sm" />
                <div className="flex-1">
                  <div className="text-body">{shortcut.label}</div>
                  <div className="text-caption text-muted-foreground">{shortcut.description}</div>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* Back to Selector */}
      {activeMode !== 'selector' && (
        <Card className="card-modern">
          <div className="p-lg">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => onModeSelect('selector')}
            >
              ← Back to Selection
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};