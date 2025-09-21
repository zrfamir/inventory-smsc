import { Navigation } from "@/components/Navigation";
import { Database } from "lucide-react";

interface DashboardHeaderProps {
  totalItems: number;
}

export const DashboardHeader = ({ totalItems }: DashboardHeaderProps) => {
  return (
    <header className="sticky top-0 z-50 border-b border-border/20 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-6">
          {/* Logo and Title Section */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-lg">
              <Database className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">
                Inventory Manager
              </h1>
              <p className="text-sm text-muted-foreground">
                {totalItems.toLocaleString()} items
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <Navigation />
      </div>
    </header>
  );
};