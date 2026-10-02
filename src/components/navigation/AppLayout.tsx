import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ModernAppSidebar } from "./ModernAppSidebar";
import { PanelLeftClose, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { userService } from "@/services/userService";
import { toast } from "sonner";
import { ZoomControls } from "@/components/ui/ZoomControls";

interface AppLayoutProps {
  children: React.ReactNode;
  totalItems?: number;
}

export function AppLayout({ children, totalItems = 0 }: AppLayoutProps) {
  const handleLogout = () => {
    userService.clearCurrentUser();
    toast.success("Logged out successfully");
    window.location.reload();
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <ModernAppSidebar totalItems={totalItems} />
        <div className="flex-1 flex flex-col min-w-0">
          {/* Safe area spacer for Android/iOS status bar */}
          <div className="bg-black h-[env(safe-area-inset-top)]" />
          <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm">
            <div className="flex h-10 items-center justify-between px-3 gap-2">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="h-7 px-2 hover:bg-muted/50">
                  <PanelLeftClose className="h-3.5 w-3.5" />
                </SidebarTrigger>
                <div className="text-xs text-muted-foreground lg:hidden">
                  {totalItems.toLocaleString()} items
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                <ZoomControls />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="h-7 w-7 p-0 hover:bg-muted/50"
                  title="Log out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-muted/20">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}