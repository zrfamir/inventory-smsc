import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Play, FileText, Calendar, CheckCircle, AlertTriangle, Trash } from "lucide-react";
import { localChecklistService as checklistService } from "@/services/localStorage/localChecklistService";
import { ChecklistSession } from "@/types/database-checklist";
import { useToast } from "@/hooks/use-toast";

interface SessionSelectorProps {
  onSessionSelect: (session: ChecklistSession) => void;
}

export const SessionSelector = ({ onSessionSelect }: SessionSelectorProps) => {
  const [sessions, setSessions] = useState<ChecklistSession[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [sessionName, setSessionName] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await checklistService.getAllSessions();
      setSessions(data);
    } catch (error) {
      console.error('Failed to load sessions:', error);
      toast({
        title: "Error",
        description: "Failed to load checklist sessions",
        variant: "destructive"
      });
    }
  };

  const handleCreateSession = async () => {
    if (!sessionName.trim()) {
      toast({
        title: "Error",
        description: "Session name is required",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      const session = await checklistService.createSession({
        session_name: sessionName.trim(),
        notes: notes.trim() || undefined,
        created_by: "Current User" // Replace with actual user when auth is implemented
      });

      // Initialize session with inventory items
      await checklistService.initializeSessionItems(session.id);

      toast({
        title: "Success",
        description: `Checklist session "${session.session_name}" created successfully`
      });

      setSessionName("");
      setNotes("");
      setIsCreateDialogOpen(false);
      onSessionSelect(session);
    } catch (error) {
      console.error('Failed to create session:', error);
      toast({
        title: "Error",
        description: "Failed to create checklist session",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      'in_progress': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'completed': 'bg-green-500/10 text-green-400 border-green-500/20',
      'cancelled': 'bg-red-500/10 text-red-400 border-red-500/20'
    };
    
    return (
      <Badge className={variants[status as keyof typeof variants] || variants.in_progress}>
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const getProgressPercentage = (session: ChecklistSession) => {
    if (session.total_items === 0) return 0;
    return Math.round((session.verified_items / session.total_items) * 100);
  };

  const handleDeleteSession = async (sessionId: string, sessionName: string) => {
    try {
      setDeletingSessionId(sessionId);
      await checklistService.deleteSession(sessionId);
      
      toast({
        title: "Session Deleted",
        description: `Checklist session "${sessionName}" has been deleted successfully`
      });
      
      await loadSessions(); // Refresh the list
    } catch (error) {
      console.error('Failed to delete session:', error);
      toast({
        title: "Error",
        description: "Failed to delete checklist session",
        variant: "destructive"
      });
    } finally {
      setDeletingSessionId(null);
    }
  };

  return (
    <div className="space-y-3xl animate-fade-slide-in">

      {/* Quick Stats if sessions exist */}
      {sessions.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10">
              <div className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {sessions.filter(s => s.status === 'in_progress').length}
                </div>
                <div className="text-caption text-blue-600/70 dark:text-blue-400/70">Active Sessions</div>
              </div>
            </Card>
            <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10">
              <div className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {sessions.filter(s => s.status === 'completed').length}
                </div>
                <div className="text-caption text-green-600/70 dark:text-green-400/70">Completed</div>
              </div>
            </Card>
            <Card className="border-0 bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/20 dark:to-purple-900/10">
              <div className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {sessions.reduce((acc, s) => acc + s.total_items, 0)}
                </div>
                <div className="text-caption text-purple-600/70 dark:text-purple-400/70">Total Items</div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Action Section */}
      <div className="max-w-4xl mx-auto space-y-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="heading-lg">Audit Sessions</h2>
            <p className="text-body text-muted-foreground">Manage your inventory verification sessions</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary-gradient shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300">
                <Plus className="h-4 w-4 mr-2" />
                New Audit Session
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Create New Audit Session</DialogTitle>
                <DialogDescription>
                  Start a new physical inventory verification session to count and verify your items
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="session-name">Session Name *</Label>
                  <Input
                    id="session-name"
                    value={sessionName}
                    onChange={(e) => setSessionName(e.target.value)}
                    placeholder="e.g., Monthly Inventory Check - January 2024"
                    className="bg-background border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="session-notes">Notes (Optional)</Label>
                  <Textarea
                    id="session-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any special instructions or notes for this session..."
                    className="bg-background border-border"
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateSession} 
                  disabled={loading}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  {loading ? "Creating..." : "Create Session"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Sessions Grid */}
        <div className="grid gap-lg md:grid-cols-2 lg:grid-cols-3">
          {sessions.map((session) => (
            <Card key={session.id} className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
              <div className="relative overflow-hidden rounded-t-xl">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative p-6 pb-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="heading-secondary line-clamp-2 group-hover:text-primary transition-colors">
                        {session.session_name}
                      </h3>
                      <div className="flex items-center gap-2 mt-2 text-caption text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(session.started_at).toLocaleDateString()}
                      </div>
                    </div>
                    {getStatusBadge(session.status)}
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-caption">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{getProgressPercentage(session)}%</span>
                    </div>
                    <div className="w-full bg-muted/50 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${getProgressPercentage(session)}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center gap-2 text-caption">
                      <div className="p-1 bg-blue-100 dark:bg-blue-900/30 rounded">
                        <FileText className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="text-muted-foreground">Items:</span>
                      <span className="font-medium">{session.total_items}</span>
                    </div>
                    <div className="flex items-center gap-2 text-caption">
                      <div className="p-1 bg-green-100 dark:bg-green-900/30 rounded">
                        <CheckCircle className="h-3 w-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-muted-foreground">Done:</span>
                      <span className="font-medium">{session.verified_items}</span>
                    </div>
                    {session.items_with_discrepancies > 0 && (
                      <div className="flex items-center gap-2 text-caption col-span-2">
                        <div className="p-1 bg-yellow-100 dark:bg-yellow-900/30 rounded">
                          <AlertTriangle className="h-3 w-3 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <span className="text-muted-foreground">Discrepancies:</span>
                        <span className="font-medium text-yellow-600 dark:text-yellow-400">{session.items_with_discrepancies}</span>
                      </div>
                    )}
                  </div>

                  {session.notes && (
                    <div className="mb-4 p-3 bg-muted/30 rounded-lg">
                      <p className="text-caption text-muted-foreground line-clamp-2">
                        {session.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 pt-0 flex gap-2">
                <Button 
                  onClick={() => onSessionSelect(session)}
                  className="flex-1 btn-primary-gradient shadow-md hover:shadow-lg transition-all duration-300"
                  size="sm"
                >
                  <Play className="h-3 w-3 mr-2" />
                  {session.status === 'completed' ? 'View Results' : 'Continue'}
                </Button>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="px-3 border-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all duration-200"
                      disabled={deletingSessionId === session.id}
                    >
                      {deletingSessionId === session.id ? (
                        <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        <Trash className="h-3 w-3" />
                      )}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border">
                    <DialogHeader>
                      <DialogTitle>Delete Audit Session</DialogTitle>
                      <DialogDescription>
                        Are you sure you want to delete "{session.session_name}"? This action cannot be undone and will permanently remove all checklist data for this session.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline">Cancel</Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleDeleteSession(session.id, session.session_name)}
                        disabled={deletingSessionId === session.id}
                      >
                        {deletingSessionId === session.id ? "Deleting..." : "Delete Session"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </Card>
          ))}

          {/* Empty State */}
          {sessions.length === 0 && (
            <Card className="col-span-full border-2 border-dashed border-muted bg-gradient-to-br from-muted/20 to-transparent">
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <div className="p-4 bg-muted/20 rounded-2xl mb-6">
                  <FileText className="h-12 w-12 text-muted-foreground" />
                </div>
                <h3 className="heading-secondary mb-3">No Audit Sessions Yet</h3>
                <p className="text-body text-muted-foreground mb-8 max-w-md">
                  Create your first audit session to start verifying inventory locations and quantities
                </p>
                <Button 
                  onClick={() => setIsCreateDialogOpen(true)}
                  className="btn-primary-gradient shadow-lg hover:shadow-xl transition-all duration-300"
                  size="lg"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Session
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};