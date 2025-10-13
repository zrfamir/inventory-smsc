import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { exportService } from "@/services/excel/exportService";
import { localChecklistService } from "@/services/localStorage/localChecklistService";

export const AuditDataExport = () => {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<Array<{ id: string; name: string; created_at: string }>>([]);
  const [selectedSession, setSelectedSession] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadAvailableSessions();
  }, []);

  const loadAvailableSessions = async () => {
    try {
      // Load sessions from checklist service
      const checklistSessions = await localChecklistService.getAllSessions();
      
      const sessionsList = checklistSessions.map(session => ({
        id: session.id,
        name: session.session_name,
        created_at: session.created_at
      }));
      
      setSessions(sessionsList);
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const handleExportAuditData = async () => {
    try {
      setIsLoading(true);
      const success = await exportService.exportAuditDataToExcel(
        selectedSession === "all" ? undefined : selectedSession
      );
      
      if (success) {
        toast({
          title: "Audit Data Export Complete",
          description: `Audit data${selectedSession === "all" ? "" : ` for ${selectedSession}`} has been exported to Excel.`,
        });
      }
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the Excel file.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <FileSpreadsheet className="h-5 w-5 text-accent" />
          Audit Data Export
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Export inventory audit data including adjustments and logs. Select a specific session or export all data.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Select Session
          </label>
          <Select value={selectedSession} onValueChange={setSelectedSession}>
            <SelectTrigger className="bg-background border-border text-foreground">
              <SelectValue placeholder="Select a session" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="all" className="text-foreground">
                All Sessions
              </SelectItem>
              {sessions.map(session => (
                <SelectItem key={session.id} value={session.id} className="text-foreground">
                  {session.name} ({new Date(session.created_at).toLocaleDateString()})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {sessions.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No audit sessions found. Audit data is created during checklist sessions.
            </p>
          )}
        </div>

        <Button
          onClick={handleExportAuditData}
          disabled={isLoading}
          className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Download className="mr-2 h-4 w-4" />
          {isLoading ? "Exporting..." : "Export Audit Data"}
        </Button>

        <div className="mt-4 p-4 bg-muted/50 rounded-lg border border-border">
          <h4 className="text-sm font-medium text-foreground mb-2">Export Details</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Exports inventory adjustments with approval status</li>
            <li>• Includes detailed audit logs for tracking changes</li>
            <li>• Filter by specific checklist session or export all</li>
            <li>• Multi-sheet Excel format for easy analysis</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
