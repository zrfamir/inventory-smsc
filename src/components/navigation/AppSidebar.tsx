import { NavLink, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  Settings,
  Logs,
  RefreshCw,
  CheckSquare,
  AlertTriangle,
  BarChart3,
  Plus,
  Wrench,
  Eye,
  EyeOff,
  FileText
} from "lucide-react";
import { useState } from "react";
import { SidebarUserMenu } from "@/components/SidebarUserMenu";

interface AppSidebarProps {
  totalItems: number;
}

const regularNavItems = [
  { title: "Dashboard", url: "/", icon: BarChart3 },
  { title: "Check I/O", url: "/checkin-out", icon: RefreshCw },
  { title: "SOP", url: "/sop", icon: FileText },
  { title: "Logs", url: "/logs", icon: Logs },
  { title: "Alerts", url: "/stock-alerts", icon: AlertTriangle }
];

const advancedNavItems = [
  { title: "Editor", url: "/editor", icon: Plus },
  { title: "Checklist", url: "/checklist", icon: CheckSquare },
  { title: "Settings", url: "/settings", icon: Settings }
];

export function AppSidebar({ totalItems }: AppSidebarProps) {
  const { state } = useSidebar();
  const location = useLocation();
  const isCollapsed = state === "collapsed";
  const [showAdvanced, setShowAdvanced] = useState(() => {
    const stored = localStorage.getItem('showAdvanced');
    return stored ? JSON.parse(stored) : false;
  });

  const isActive = (url: string) => {
    if (url === "/") return location.pathname === "/";
    return location.pathname.startsWith(url);
  };

  const handleAdvancedToggle = (checked: boolean) => {
    setShowAdvanced(checked);
    localStorage.setItem('showAdvanced', JSON.stringify(checked));
  };

  const navItems = showAdvanced ? [...regularNavItems, ...advancedNavItems] : regularNavItems;

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50">
      <SidebarHeader className="border-b border-border/50 p-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
            <BarChart3 className="w-3 h-3 text-primary-foreground" />
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <h2 className="font-medium text-xs text-foreground">Inventory</h2>
              <p className="text-xs text-muted-foreground">
                {totalItems.toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end={item.url === "/"}
                      className={({ isActive }) =>
                        isActive 
                          ? "bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium" 
                          : "hover:bg-muted/50 text-muted-foreground hover:text-foreground text-xs"
                      }
                      title={item.title}
                    >
                      <item.icon className="w-4 h-4" />
                      {!isCollapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Advanced Features Toggle */}
        <SidebarGroup className="mt-auto border-t border-border/50 pt-2">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAdvancedToggle(!showAdvanced)}
                    className={`w-full justify-start text-xs ${
                      showAdvanced 
                        ? "text-primary hover:text-primary/80" 
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    title={showAdvanced ? "Hide advanced features" : "Show advanced features"}
                  >
                    {showAdvanced ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    {!isCollapsed && (
                      <span>
                        {showAdvanced ? "Hide Advanced" : "Show Advanced"}
                      </span>
                    )}
                  </Button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* User Menu at the bottom */}
      <SidebarFooter className="border-t border-border/50 p-0">
        <SidebarUserMenu isCollapsed={isCollapsed} />
      </SidebarFooter>
    </Sidebar>
  );
}