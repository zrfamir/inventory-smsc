import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  Plus, 
  RefreshCw, 
  Settings, 
  FileText, 
  AlertTriangle,
  CheckSquare,
  Download,
  BarChart3
} from "lucide-react";

interface QuickNavigationProps {
  totalItems: number;
}

export const QuickNavigation = ({ totalItems }: QuickNavigationProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    {
      title: "Add New Item",
      description: "Create new inventory items",
      icon: Plus,
      path: "/editor",
      variant: "default" as const,
      primary: true
    },
    {
      title: "Check In/Out",
      description: "Track item movements",
      icon: RefreshCw,
      path: "/checkin-out",
      variant: "outline" as const
    },
    {
      title: "Physical Count",
      description: "Audit inventory levels",
      icon: CheckSquare,
      path: "/checklist",
      variant: "outline" as const
    },
    {
      title: "Activity Logs",
      description: "View transaction history",
      icon: FileText,
      path: "/logs",
      variant: "outline" as const
    },
    {
      title: "Stock Alerts",
      description: "Manage low stock items",
      icon: AlertTriangle,
      path: "/stock-alerts",
      variant: "outline" as const
    },
    {
      title: "Settings",
      description: "Configure system preferences",
      icon: Settings,
      path: "/settings",
      variant: "outline" as const
    }
  ];

  const quickActions = [
    {
      title: "Analytics",
      icon: BarChart3,
      action: () => {
        // TODO: Navigate to analytics page
        console.log("Analytics clicked");
      }
    }
  ];

  return (
    <Card className="bg-card border-border">
      <CardContent className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground">Quick Actions</h2>
          <p className="text-sm text-muted-foreground">
            {totalItems.toLocaleString()} items in local inventory
          </p>
        </div>

        {/* Main Navigation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Button
                key={item.path}
                variant={isActive ? "default" : item.variant}
                size="lg"
                onClick={() => navigate(item.path)}
                className={`h-auto p-4 flex flex-col items-start text-left gap-2 ${
                  item.primary && !isActive ? 'border-primary/50 bg-primary/5 hover:bg-primary/10' : ''
                } ${isActive ? 'bg-primary text-primary-foreground' : ''}`}
              >
                <div className="flex items-center gap-2 w-full">
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.title}</span>
                </div>
                <span className={`text-sm ${isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                  {item.description}
                </span>
              </Button>
            );
          })}
        </div>

        <Separator className="my-4" />

        {/* Quick Actions */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-muted-foreground">Quick Tools</h3>
          <div className="flex items-center gap-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Button
                  key={action.title}
                  variant="ghost"
                  size="sm"
                  onClick={action.action}
                  className="gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {action.title}
                </Button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};