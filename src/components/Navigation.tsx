
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Settings, 
  FileEdit, 
  ClipboardList, 
  Activity, 
  PackagePlus, 
  Home, 
  AlertTriangle, 
  ChevronRight,
  
} from "lucide-react";

export const Navigation = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { 
      path: "/", 
      label: "Dashboard", 
      icon: Home, 
      shortLabel: "Dashboard",
      description: "Overview and statistics"
    },
    { 
      path: "/stock-alerts", 
      label: "Stock Alerts", 
      icon: AlertTriangle, 
      shortLabel: "Alerts",
      description: "Low stock notifications",
      badge: "2" // Example badge
    },
    { 
      path: "/checkin-out", 
      label: "Check In/Out", 
      icon: PackagePlus, 
      shortLabel: "Check I/O",
      description: "Manage quantities"
    },
    { 
      path: "/editor", 
      label: "Item Editor", 
      icon: FileEdit, 
      shortLabel: "Editor",
      description: "Add and edit items"
    },
    { 
      path: "/checklist", 
      label: "Checklist", 
      icon: ClipboardList, 
      shortLabel: "Checklist",
      description: "Audit and verify"
    },
    { 
      path: "/logs", 
      label: "Activity Logs", 
      icon: Activity, 
      shortLabel: "Logs",
      description: "View system activity"
    },
    { 
      path: "/settings", 
      label: "Settings", 
      icon: Settings, 
      shortLabel: "Settings",
      description: "Configure system"
    },
  ];

  return (
    <ScrollArea className="w-full">
      <div className="flex gap-2 pb-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;
          
          return (
            <Link key={item.path} to={item.path} className="flex-shrink-0">
              <Button 
                variant={isActive ? "default" : "outline"} 
                className={`group relative transition-all duration-200 border-border/50 ${
                  isActive 
                    ? 'btn-primary-gradient shadow-md border-primary/30' 
                    : 'hover:bg-muted/50 hover:border-primary/30 hover:shadow-md'
                } ${
                  item.badge ? 'pr-8' : ''
                }`}
                size="sm"
              >
                <Icon className={`h-4 w-4 mr-2 transition-colors ${
                  isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'
                }`} />
                
                <span className={`hidden sm:inline font-medium ${
                  isActive ? 'text-primary-foreground' : 'text-foreground'
                }`}>
                  {item.label}
                </span>
                
                <span className={`sm:hidden font-medium ${
                  isActive ? 'text-primary-foreground' : 'text-foreground'
                }`}>
                  {item.shortLabel}
                </span>

                {!isActive && (
                  <ChevronRight className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}

                {item.badge && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                  >
                    {item.badge}
                  </Badge>
                )}
              </Button>
            </Link>
          );
        })}
      </div>
    </ScrollArea>
  );
};
