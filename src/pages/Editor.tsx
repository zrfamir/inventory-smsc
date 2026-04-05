import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { AppLayout } from "@/components/navigation/AppLayout";
import { useLayoutData } from "@/hooks/useLayoutData";
import { EditorModeSelector } from "@/components/editor/EditorModeSelector";
import { CreateNewItemEditor } from "@/components/editor/CreateNewItemEditor";
import { AddToExistingEditor } from "@/components/editor/AddToExistingEditor";
import { ModernItemEditor } from "@/components/editor/ModernItemEditor";
import { ItemManagement } from "@/components/editor/ItemManagement";
import { LocationsCategories } from "@/components/settings/LocationsCategories";
import { CategoryPrefixSettings } from "@/components/settings/CategoryPrefixSettings";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useToast } from "@/hooks/use-toast";
import { useAppInitialization } from "@/hooks/useAppInitialization";
import { localMultiLocationInventoryService as multiLocationInventoryService } from "@/services/localStorage/localMultiLocationInventoryService";
import { type MultiLocationItem } from "@/types/multiLocationInventory";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/ui/page-header";
import { Plus, Settings, Edit, Hash } from "lucide-react";

type EditorMode = 'selector' | 'create-new' | 'add-existing' | 'edit-item';
type EditorTab = 'inventory' | 'manage' | 'edit-items' | 'id-prefixes';

const Editor = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isInitialized, isLoading } = useAppInitialization();
  const { totalItems } = useLayoutData();
  const [loadedItem, setLoadedItem] = useState<MultiLocationItem | null>(null);
  const [itemLoading, setItemLoading] = useState(false);
  const [editorMode, setEditorMode] = useState<EditorMode>('selector');
  const [activeTab, setActiveTab] = useState<EditorTab>('inventory');

  // Determine mode and tab based on URL parameters
  const urlItemId = searchParams.get('itemId');
  const urlMode = searchParams.get('mode');
  const urlTab = searchParams.get('tab') as EditorTab || 'inventory';

  // Set mode and tab based on URL parameters
  useEffect(() => {
    setActiveTab(urlTab);
    
    if (urlItemId) {
      setEditorMode('edit-item');
    } else if (urlMode === 'create') {
      setEditorMode('create-new');
    } else if (urlMode === 'add-existing') {
      setEditorMode('add-existing');
    } else {
      setEditorMode('selector');
    }
  }, [urlItemId, urlMode, urlTab]);

  // Load item from URL if specified
  useEffect(() => {
    if (!isInitialized || !urlItemId || editorMode !== 'edit-item') return;
    
    setItemLoading(true);
    const loadItem = async () => {
      try {
        const foundItem = await multiLocationInventoryService.getItemByItemId(urlItemId);
        if (foundItem) {
          setLoadedItem(foundItem);
          toast({
            title: "Item Loaded",
            description: `Editing ${foundItem.template.name}`,
          });
        } else {
          toast({
            title: "Item Not Found",
            description: `No item found with ID: ${urlItemId}`,
            variant: "destructive",
          });
          // Clear invalid URL parameter and return to selector
          navigate('/editor', { replace: true });
          setEditorMode('selector');
        }
      } catch (error) {
        console.error('Error loading item:', error);
        toast({
          title: "Error",
          description: "Failed to load item details",
          variant: "destructive",
        });
        navigate('/editor', { replace: true });
        setEditorMode('selector');
      } finally {
        setItemLoading(false);
      }
    };

    loadItem();
  }, [urlItemId, isInitialized, navigate, toast, editorMode]);

  const handleTabChange = (tab: EditorTab) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams);
    params.set('tab', tab);
    setSearchParams(params);
  };

  const handleModeSwitch = (newMode: 'add' | 'edit', itemId?: string) => {
    if (newMode === 'add') {
      setLoadedItem(null);
      navigate('/editor?mode=create', { replace: true });
      setEditorMode('create-new');
    } else if (newMode === 'edit' && itemId) {
      navigate(`/editor?itemId=${encodeURIComponent(itemId)}`, { replace: true });
      setEditorMode('edit-item');
    }
  };

  const handleBackToSelector = () => {
    navigate('/editor', { replace: true });
    setEditorMode('selector');
    setLoadedItem(null);
  };

  const handleCreateNewMode = () => {
    navigate('/editor?mode=create', { replace: true });
    setEditorMode('create-new');
  };

  const handleAddExistingMode = () => {
    navigate('/editor?mode=add-existing', { replace: true });
    setEditorMode('add-existing');
  };

  const handleSuccess = () => {
    toast({
      title: "Success",
      description: "Operation completed successfully",
    });
    
    // Return to selector after successful operation
    setTimeout(() => {
      handleBackToSelector();
    }, 1000);
  };

  if (isLoading) {
    return (
      <AppLayout totalItems={totalItems}>
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-card/50 flex items-center justify-center">
          <div className="relative max-w-sm mx-auto">
            <div className="glass-effect rounded-2xl p-8 text-center space-y-6 animate-scale-in">
              <div className="relative mx-auto w-20 h-20">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary via-accent to-primary animate-spin opacity-20 blur-sm"></div>
                <div className="absolute inset-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/30"></div>
                <div className="absolute inset-4 rounded-full bg-primary animate-pulse"></div>
              </div>
              <div className="space-y-2">
                <h2 className="heading-secondary">Loading Editor</h2>
                <p className="text-caption">Initializing your workspace...</p>
              </div>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout totalItems={totalItems}>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-card/30">
        <div className="page-container">
          <div className="space-y-2xl animate-fade-slide-in">
            <PageHeader 
              title="Inventory Editor"
              descriptionTooltip="Manage your inventory items and system configurations"
              titleIcon={<Plus className="h-6 w-6 text-primary" />}
            />
            
            <ErrorBoundary>
              <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-4">
                  <TabsTrigger value="inventory" className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Add Items</span>
                    <span className="sm:hidden">Add</span>
                  </TabsTrigger>
                  <TabsTrigger value="edit-items" className="flex items-center gap-2">
                    <Edit className="h-4 w-4" />
                    <span className="hidden sm:inline">Edit/Delete</span>
                    <span className="sm:hidden">Edit</span>
                  </TabsTrigger>
                  <TabsTrigger value="manage" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    <span className="hidden sm:inline">Manage</span>
                    <span className="sm:hidden">Setup</span>
                  </TabsTrigger>
                  <TabsTrigger value="id-prefixes" className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    <span className="hidden sm:inline">ID Prefixes</span>
                    <span className="sm:hidden">IDs</span>
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="inventory" className="mt-6">
                  {itemLoading ? (
                    <div className="max-w-4xl mx-auto">
                      <div className="glass-effect rounded-xl p-12 text-center animate-fade-slide-in">
                        <div className="relative w-12 h-12 mx-auto mb-6">
                          <div className="absolute inset-0 rounded-full border-2 border-primary/20"></div>
                          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin"></div>
                        </div>
                        <p className="text-body">Loading item details...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3xl max-w-4xl mx-auto">
                      {editorMode === 'selector' && (
                        <EditorModeSelector
                          onSelectCreateNew={handleCreateNewMode}
                          onSelectAddToExisting={handleAddExistingMode}
                        />
                      )}

                      {editorMode === 'create-new' && (
                        <CreateNewItemEditor
                          onSuccess={handleSuccess}
                          onCancel={handleBackToSelector}
                        />
                      )}

                      {editorMode === 'add-existing' && (
                        <AddToExistingEditor
                          onSuccess={handleSuccess}
                          onCancel={handleBackToSelector}
                        />
                      )}

                      {editorMode === 'edit-item' && loadedItem && (
                        <ModernItemEditor
                          mode="edit"
                          item={loadedItem}
                          onModeSwitch={handleModeSwitch}
                          onSuccess={handleSuccess}
                        />
                      )}
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="edit-items" className="mt-6">
                  <div className="max-w-4xl mx-auto">
                    <ItemManagement />
                  </div>
                </TabsContent>
                
                <TabsContent value="manage" className="mt-6">
                  <div className="max-w-4xl mx-auto">
                    <LocationsCategories />
                  </div>
                </TabsContent>
                
                <TabsContent value="id-prefixes" className="mt-6">
                  <div className="max-w-4xl mx-auto">
                    <CategoryPrefixSettings />
                  </div>
                </TabsContent>
              </Tabs>
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Editor;