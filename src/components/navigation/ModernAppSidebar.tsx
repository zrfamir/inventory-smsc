import { NavLink, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { 
  Home,
  RefreshCw,
  FileText,
  Activity,
  AlertTriangle,
  Settings,
  Plus,
  CheckSquare,
  BarChart3,
  Layers,
  Package
} from "lucide-react";
import { useState, useEffect } from "react";
import { ModernSidebarUserMenu } from "@/components/ModernSidebarUserMenu";

interface ModernAppSidebarProps {
  totalItems: number;
}

const primaryNavItems = [
  { 
    title: "Dashboard", 
    url: "/", 
    icon: Home,
    description: "Overview & Analytics"
  },
  { 
    title: "Check In/Out", 
    url: "/checkin-out", 
    icon: RefreshCw,
    description: "Item Transactions"
  },
  { 
    title: "Activity Logs", 
    url: "/logs", 
    icon: Activity,
    description: "Transaction History"
  }
];

const managementNavItems = [
  { 
    title: "Stock Alerts", 
    url: "/stock-alerts", 
    icon: AlertTriangle,
    description: "Low Stock Warnings"
  },
  { 
    title: "Item Editor", 
    url: "/editor", 
    icon: Plus,
    description: "Add & Edit Items"
  },
  { 
    title: "Inventory Audit", 
    url: "/checklist", 
    icon: CheckSquare,
    description: "Physical Count"
  },
  { 
    title: "SOP Guide", 
    url: "/sop", 
    icon: FileText,
    description: "Procedures & Help"
  }
];

export function ModernAppSidebar({ totalItems }: ModernAppSidebarProps) {
  const { state, setOpen } = useSidebar();
  const location = useLocation();
  const isCollapsed = state === "collapsed";
  const [showManagement, setShowManagement] = useState(() => {
    const stored = localStorage.getItem('showManagement');
    return stored ? JSON.parse(stored) : false;
  });

  const isActive = (url: string) => {
    if (url === "/") return location.pathname === "/";
    return location.pathname.startsWith(url);
  };

  const handleManagementToggle = () => {
    const newState = !showManagement;
    setShowManagement(newState);
    localStorage.setItem('showManagement', JSON.stringify(newState));
  };

  // Auto-hover functionality
  const handleMouseEnter = () => {
    setOpen(true);
  };

  const handleMouseLeave = () => {
    setOpen(false);
  };

  const NavItem = ({ item, isMain = false }: { item: any; isMain?: boolean }) => {
    const active = isActive(item.url);
    
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild className="group">
          <NavLink 
            to={item.url} 
            end={item.url === "/"}
            className={`
              relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
              transition-all duration-200 ease-in-out
              ${active 
                ? 'bg-primary text-primary-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }
              ${isCollapsed ? 'justify-center' : 'justify-start'}
            `}
            title={isCollapsed ? `${item.title} - ${item.description}` : undefined}
          >
            <item.icon className={`
              ${active ? 'text-primary-foreground' : 'text-current'} 
              transition-transform duration-200 group-hover:scale-110
              ${isCollapsed ? 'h-5 w-5' : 'h-4 w-4'}
            `} />
            
            {!isCollapsed && (
              <div className="flex flex-col items-start flex-1 min-w-0">
                <span className="truncate">{item.title}</span>
                <span className={`
                  text-xs transition-colors duration-200
                  ${active ? 'text-primary-foreground/70' : 'text-muted-foreground'}
                `}>
                  {item.description}
                </span>
              </div>
            )}
            
            {/* Active indicator */}
            {active && !isCollapsed && (
              <div className="absolute right-2 w-1.5 h-1.5 bg-primary-foreground rounded-full animate-pulse" />
            )}
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar 
      collapsible="icon" 
      className="border-r border-border/50 bg-background/95 backdrop-blur-sm"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Header with User */}
      <SidebarHeader className="border-b border-border/30 p-0">
        <ModernSidebarUserMenu isCollapsed={isCollapsed} />
      </SidebarHeader>

      <SidebarContent className="py-4 space-y-6">
        {/* Primary Navigation */}
        <SidebarGroup>
          {!isCollapsed && (
            <div className="px-4 pb-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Operations
              </h3>
            </div>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {primaryNavItems.map((item) => (
                <NavItem key={item.url} item={item} isMain={true} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Management Section */}
        <SidebarGroup>
          {!isCollapsed && (
            <div className="px-4 pb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleManagementToggle}
                className="h-auto p-0 font-semibold text-xs text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors duration-200"
              >
                <div className="flex items-center gap-2 w-full">
                  <Layers className="h-3 w-3" />
                  <span>Management</span>
                  <div className={`
                    ml-auto transform transition-transform duration-200
                    ${showManagement ? 'rotate-90' : 'rotate-0'}
                  `}>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </Button>
            </div>
          )}
          
          <div className={`
            transition-all duration-300 ease-in-out overflow-hidden
            ${showManagement || isCollapsed ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}
          `}>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1 px-2">
                {managementNavItems.map((item) => (
                  <NavItem key={item.url} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </div>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with Settings */}
      <SidebarFooter className="border-t border-border/30 p-2">
        <SidebarMenu>
          <NavItem item={{
            title: "Settings",
            url: "/settings",
            icon: Settings,
            description: "App Configuration"
          }} />
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}