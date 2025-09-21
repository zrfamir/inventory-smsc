interface DashboardLoadingProps {
  error?: string | null;
}

export const DashboardLoading = ({ error }: DashboardLoadingProps) => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center animate-scale-in">
        <div className="relative">
          <div className="animate-spin rounded-full h-20 w-20 border-2 border-primary/20 border-t-primary mx-auto mb-6"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 bg-primary rounded-full animate-pulse"></div>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Loading Inventory</h2>
        <p className="text-muted-foreground">
          {error ? `Error: ${error}` : 'Initializing your workspace...'}
        </p>
        {error && (
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Refresh Page
          </button>
        )}
      </div>
    </div>
  );
};