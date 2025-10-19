import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, FileText, CheckCircle2, Clock, PackagePlus, Download } from "lucide-react";
import { ChecklistSession } from "@/types/database-checklist";

interface ModernChecklistHeaderProps {
  currentSession: ChecklistSession;
  verifiedCount: number;
  totalCount: number;
  discrepancyCount: number;
  onBackToSessions: () => void;
  onCompleteSession: () => void;
  onAddNewItem: () => void;
  onApplyChanges?: () => void;
  readonly?: boolean;
}

export const ModernChecklistHeader = ({
  currentSession,
  verifiedCount,
  totalCount,
  discrepancyCount,
  onBackToSessions,
  onCompleteSession,
  onAddNewItem,
  onApplyChanges,
  readonly = false
}: ModernChecklistHeaderProps) => {
  const completionPercentage = totalCount > 0 ? (verifiedCount / totalCount) * 100 : 0;
  const isComplete = verifiedCount === totalCount && totalCount > 0;
  
  return (
    <div className="bg-gradient-to-r from-background via-card/30 to-background border-b border-border/60 backdrop-blur-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation & Title */}
        <div className="py-4 border-b border-border/30">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onBackToSessions}
                className="shrink-0 hover:bg-muted/60 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Back to Sessions</span>
                <span className="sm:hidden">Back</span>
              </Button>
              
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground truncate">
                  {currentSession.session_name}
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  {currentSession.status === 'completed' 
                    ? 'Completed session - view only' 
                    : 'Active inventory verification session'
                  }
                </p>
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex items-center gap-3">
              <Badge 
                variant={currentSession.status === 'completed' ? 'default' : 'secondary'}
                className="px-3 py-1 font-medium"
              >
                {currentSession.status === 'completed' ? (
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                ) : (
                  <Clock className="h-3 w-3 mr-1" />
                )}
                {currentSession.status === 'completed' ? 'Completed' : 'In Progress'}
              </Badge>
            </div>
          </div>
        </div>

        {/* Progress Section */}
        <div className="py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            {/* Progress Stats */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-accent" />
                  <span className="font-semibold text-foreground">Verification Progress</span>
                </div>
                <span className="text-sm font-medium text-muted-foreground">
                  {verifiedCount} of {totalCount} items
                </span>
              </div>
              
              <Progress 
                value={completionPercentage} 
                className="h-3 bg-muted/50"
              />
              
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>{completionPercentage.toFixed(0)}% Complete</span>
                <span>{totalCount - verifiedCount} remaining</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-end gap-3">
              {!readonly && currentSession.status === 'in_progress' && (
                <Button 
                  onClick={onAddNewItem}
                  size="lg"
                  variant="outline"
                  className="border-accent text-accent hover:bg-accent/10 font-medium px-6 py-3"
                >
                  <PackagePlus className="h-4 w-4 mr-2" />
                  Add New Item
                </Button>
              )}
              {currentSession.status === 'completed' && onApplyChanges && discrepancyCount > 0 && (
                <Button 
                  onClick={onApplyChanges}
                  size="lg"
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium px-6 py-3 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Apply Changes to Inventory
                </Button>
              )}
              {!readonly && currentSession.status === 'in_progress' && isComplete && (
                <Button 
                  onClick={onCompleteSession}
                  size="lg"
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium px-6 py-3 shadow-lg hover:shadow-xl transition-all duration-200 min-w-[140px]"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Complete Session
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};