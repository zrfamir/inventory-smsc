import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { UserMenuDropdown } from "@/components/UserMenuDropdown";
import { PanelLeftClose } from "lucide-react";

interface AppLayoutProps {
  children: React.ReactNode;
  totalItems?: number;
}

export function AppLayout({ children, totalItems = 0 }: AppLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar totalItems={totalItems} />
        <div className="flex-1 flex flex-col">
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
              
              {/* User Menu on the right */}
              <UserMenuDropdown />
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