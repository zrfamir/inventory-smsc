
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppWrapper } from "@/components/AppWrapper";
import Index from "./pages/Index";
import Settings from "./pages/Settings";
import Editor from "./pages/Editor";
import Checklist from "./pages/Checklist";
import CheckInOut from "./pages/CheckInOut";
import InventoryLogs from "./pages/InventoryLogs";
import StockAlerts from "./pages/StockAlerts";
import SOP from "./pages/SOP";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppWrapper>
          <Toaster />
          <Sonner />
          <HashRouter>
            <ErrorBoundary fallback={
              <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="text-center space-y-4">
                  <h1 className="text-2xl font-bold text-destructive">Navigation Error</h1>
                  <p className="text-muted-foreground">Failed to load the application routing.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                  >
                    Refresh Page
                  </button>
                </div>
              </div>
            }>
              <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/editor" element={<Editor />} />
              <Route path="/checklist" element={<Checklist />} />
              <Route path="/checkin-out" element={<CheckInOut />} />
              <Route path="/logs" element={<InventoryLogs />} />
              <Route path="/stock-alerts" element={<StockAlerts />} />
              <Route path="/sop" element={<SOP />} />
              
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
              </Routes>
            </ErrorBoundary>
          </HashRouter>
        </AppWrapper>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
