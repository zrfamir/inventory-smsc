import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Plus, Edit3, Save, ArrowLeft, RefreshCw } from "lucide-react";
import { ItemSearchForm } from "./ItemSearchForm";
import { BasicInfoSection } from "./BasicInfoSection";
import { LocationSection } from "./LocationSection";
import { MultiLocationSection } from "./MultiLocationSection";
import { StockSection } from "./StockSection";
import { useMultiLocationEditor } from "@/hooks/useMultiLocationEditor";
import { type MultiLocationItem } from "@/types/multiLocationInventory";

interface ModernItemEditorProps {
  mode: 'add' | 'edit';
  item: MultiLocationItem | null;
  onModeSwitch: (mode: 'add' | 'edit', itemId?: string) => void;
  onSuccess: () => void;
}

export const ModernItemEditor = ({ mode, item, onModeSwitch, onSuccess }: ModernItemEditorProps) => {
  const {
    formData,
    updateFormData,
    locationEntries,
    setLocationEntries,
    locations,
    categories,
    brands,
    errors,
    isLoading,
    saveItem,
    generateItemId,
    refreshBrands
  } = useMultiLocationEditor({ item, onSuccess });

  const [activeSection, setActiveSection] = useState<'search' | 'basic' | 'location'>('search');

  // Auto-advance to basic info when switching to add mode
  useEffect(() => {
    if (mode === 'add') {
      setActiveSection('basic');
    } else {
      setActiveSection('search');
    }
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted', { mode, formData, isFormValid });
    
    // Generate ID if in add mode and no ID is set
    if (mode === 'add' && !formData.itemId) {
      const newId = await generateItemId();
      updateFormData({ itemId: newId });
    }
    
    await saveItem();
  };

  const handleGenerateId = async () => {
    const newId = await generateItemId();
    updateFormData({ itemId: newId });
  };

  const sections = [
    { id: 'search' as const, label: 'Search', icon: Search, show: mode !== 'add' },
    { id: 'basic' as const, label: 'Basic Info', icon: Edit3, show: true },
    { id: 'location' as const, label: 'Locations', icon: Plus, show: true },
  ];

  const isFormValid = formData.itemId && formData.name && formData.category && locationEntries.length > 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Mode Indicator & Actions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Badge variant={mode === 'add' ? 'default' : 'secondary'} className="px-3 py-1">
                {mode === 'add' ? 'Add Mode' : 'Edit Mode'}
              </Badge>
              {item && mode === 'edit' && (
                <div className="text-sm text-muted-foreground">
                  Editing: <span className="font-medium">{item.template.name}</span> ({item.template.itemId})
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  console.log('Add New button clicked');
                  onModeSwitch('add');
                }}
                disabled={mode === 'add'}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveSection('search')}
                disabled={mode === 'edit'}
              >
                <Search className="h-4 w-4 mr-2" />
                Search Item
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Section Navigation */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 overflow-x-auto">
            {sections.filter(s => s.show).map((section, index) => {
              const isActive = activeSection === section.id;
              const isCompleted = section.id === 'basic' ? formData.name && formData.category :
                                section.id === 'location' ? locationEntries.length > 0 :
                                false;
              
              return (
                <div key={section.id} className="flex items-center">
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setActiveSection(section.id)}
                    className={`flex items-center gap-2 ${isCompleted && !isActive ? 'text-green-600' : ''}`}
                  >
                    <section.icon className="h-4 w-4" />
                    {section.label}
                    {isCompleted && !isActive && (
                      <div className="w-2 h-2 bg-green-500 rounded-full ml-1" />
                    )}
                  </Button>
                  {index < sections.filter(s => s.show).length - 1 && (
                    <Separator orientation="vertical" className="h-6 mx-2" />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Search Section */}
        {activeSection === 'search' && (
          <ItemSearchForm
            onItemFound={(foundItem) => onModeSwitch('edit', foundItem.template.itemId)}
            onCreateNew={() => onModeSwitch('add')}
          />
        )}

        {/* Basic Info Section */}
        {activeSection === 'basic' && (
          <BasicInfoSection
            formData={formData}
            updateFormData={updateFormData}
            categories={categories}
            brands={brands}
            errors={errors}
            mode={mode}
            onGenerateId={handleGenerateId}
            onNext={() => setActiveSection('location')}
            onBrandAdded={refreshBrands}
          />
        )}

        {/* Multi-Location Section */}
        {activeSection === 'location' && (
          <MultiLocationSection
            locations={locations}
            locationEntries={locationEntries}
            onUpdateLocationEntries={setLocationEntries}
            errors={errors}
            onBack={() => setActiveSection('basic')}
          />
        )}

        {/* Action Buttons - Always Visible */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  console.log('Cancel button clicked');
                  window.history.back();
                }}
                disabled={isLoading}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Cancel
              </Button>

              <div className="flex items-center gap-4">
                {/* Validation Status */}
                <div className="text-sm text-muted-foreground">
                  {isFormValid ? (
                    <span className="text-green-600">✓ Ready to save</span>
                  ) : (
                    <span>Fill all required fields</span>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={!isFormValid || isLoading}
                  className="min-w-[120px]"
                  onClick={(e) => {
                    console.log('Create/Update button clicked', e);
                  }}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {isLoading ? 'Saving...' : mode === 'add' ? 'Create Item' : 'Update Item'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};