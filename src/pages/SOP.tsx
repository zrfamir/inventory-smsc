import { useState, useEffect } from "react";
import { PageLayout } from "@/components/ui/page-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Edit, Trash2, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SOPItem {
  id: string;
  title: string;
  description: string;
  content: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

const SOP = () => {
  const [sops, setSops] = useState<SOPItem[]>([
    {
      id: "1",
      title: "Daily Inventory Check",
      description: "Standard procedure for daily inventory verification",
      content: "1. Check all items in critical locations\n2. Verify quantities match system records\n3. Report discrepancies\n4. Update inventory logs",
      category: "Daily Tasks",
      createdAt: "2024-01-15",
      updatedAt: "2024-01-15"
    },
    {
      id: "2",
      title: "Emergency Equipment Protocol",
      description: "Procedures for handling emergency equipment",
      content: "1. Immediate notification to safety officer\n2. Secure the area\n3. Document the incident\n4. Follow up with maintenance",
      category: "Safety",
      createdAt: "2024-01-10",
      updatedAt: "2024-01-12"
    }
  ]);
  
  const [editMode, setEditMode] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(() => {
    const stored = localStorage.getItem('showAdvanced');
    return stored ? JSON.parse(stored) : false;
  });
  const [selectedSop, setSelectedSop] = useState<SOPItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content: "",
    category: ""
  });
  
  const { toast } = useToast();

  // Listen for changes in advanced toggle from localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem('showAdvanced');
      setShowAdvanced(stored ? JSON.parse(stored) : false);
    };

    // Listen for storage changes
    window.addEventListener('storage', handleStorageChange);
    
    // Also poll for changes since localStorage events don't fire in the same tab
    const interval = setInterval(handleStorageChange, 100);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleAddSop = () => {
    setFormData({ title: "", description: "", content: "", category: "" });
    setSelectedSop(null);
    setIsDialogOpen(true);
  };

  const handleEditSop = (sop: SOPItem) => {
    setFormData({
      title: sop.title,
      description: sop.description,
      content: sop.content,
      category: sop.category
    });
    setSelectedSop(sop);
    setIsDialogOpen(true);
  };

  const handleSaveSop = () => {
    if (!formData.title.trim()) {
      toast({
        title: "Error",
        description: "Title is required",
        variant: "destructive"
      });
      return;
    }

    if (selectedSop) {
      // Edit existing SOP
      setSops(prev => prev.map(sop => 
        sop.id === selectedSop.id 
          ? { ...sop, ...formData, updatedAt: new Date().toISOString().split('T')[0] }
          : sop
      ));
      toast({
        title: "Success",
        description: "SOP updated successfully"
      });
    } else {
      // Add new SOP
      const newSop: SOPItem = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0]
      };
      setSops(prev => [...prev, newSop]);
      toast({
        title: "Success",
        description: "SOP created successfully"
      });
    }
    
    setIsDialogOpen(false);
    setFormData({ title: "", description: "", content: "", category: "" });
    setSelectedSop(null);
  };

  const handleDeleteSop = (sopId: string) => {
    setSops(prev => prev.filter(sop => sop.id !== sopId));
    toast({
      title: "Success",
      description: "SOP deleted successfully"
    });
  };

  const categories = Array.from(new Set(sops.map(sop => sop.category))).filter(Boolean);

  return (
    <PageLayout
      title="Standard Operating Procedures"
      description="Manage and maintain standard operating procedures for your inventory operations"
      titleIcon={<FileText className="w-6 h-6" />}
      headerActions={
        <div className="flex items-center gap-4">
          {showAdvanced && (
            <div className="flex items-center space-x-2">
              <Switch
                id="edit-mode"
                checked={editMode}
                onCheckedChange={setEditMode}
              />
              <Label htmlFor="edit-mode" className="text-sm font-medium">
                Edit Mode
              </Label>
            </div>
          )}
          <Button onClick={handleAddSop} className="gap-2">
            <Plus className="w-4 h-4" />
            Add SOP
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Categories */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs">All ({sops.length})</Badge>
            {categories.map(category => (
              <Badge key={category} variant="secondary" className="text-xs">
                {category} ({sops.filter(sop => sop.category === category).length})
              </Badge>
            ))}
          </div>
        )}

        {/* SOPs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sops.map((sop) => (
            <Card key={sop.id} className="relative group hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg font-semibold truncate">{sop.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{sop.description}</p>
                    {sop.category && (
                      <Badge variant="outline" className="mt-2 text-xs">
                        {sop.category}
                      </Badge>
                    )}
                  </div>
                  {editMode && (
                    <div className="flex gap-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditSop(sop)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete SOP</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{sop.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteSop(sop.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-sm whitespace-pre-line text-muted-foreground line-clamp-4">
                    {sop.content}
                  </div>
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>Created: {sop.createdAt}</span>
                    <span>Updated: {sop.updatedAt}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {sops.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No SOPs Found</h3>
            <p className="text-muted-foreground mb-4">
              Start by creating your first standard operating procedure.
            </p>
            <Button onClick={handleAddSop} className="gap-2">
              <Plus className="w-4 h-4" />
              Create First SOP
            </Button>
          </div>
        )}
      </div>

      {/* Add/Edit SOP Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedSop ? "Edit SOP" : "Create New SOP"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter SOP title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="e.g., Daily Tasks, Safety"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of the procedure"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Procedure Content *</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Enter the detailed steps of the procedure..."
                rows={8}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveSop}>
                {selectedSop ? "Update SOP" : "Create SOP"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
};

export default SOP;