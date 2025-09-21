import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, Edit3, Save, ArrowLeft, RefreshCw, Sparkles } from "lucide-react";
import { BasicInfoSection } from "./BasicInfoSection";
import { MultiLocationSection } from "./MultiLocationSection";
import { useMultiLocationEditor } from "@/hooks/useMultiLocationEditor";

interface CreateNewItemEditorProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreateNewItemEditor = ({ onSuccess, onCancel }: CreateNewItemEditorProps) => {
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
  } = useMultiLocationEditor({ item: null, onSuccess });

  const [activeSection, setActiveSection] = useState<'basic' | 'locations'>('basic');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate ID if not set
    if (!formData.itemId) {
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
    { id: 'basic' as const, label: 'Item Details', icon: Edit3, description: 'Basic item information' },
    { id: 'locations' as const, label: 'Locations & Stock', icon: Plus, description: 'Add locations and quantities' },
  ];

  const isBasicComplete = formData.itemId && formData.name && formData.category;
  const isLocationsComplete = locationEntries.length > 0 && locationEntries.every(entry => 
    entry.location && entry.quantity && parseInt(entry.quantity) >= 0
  );
  const isFormValid = isBasicComplete && isLocationsComplete;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/10 backdrop-blur-sm">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-50" />
        <div className="relative px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-xl blur-sm" />
                <div className="relative p-3 bg-primary/10 rounded-xl border border-primary/30 backdrop-blur-sm">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-semibold text-foreground tracking-tight">
                    Create New Item
                  </h1>
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                  Add a brand new item with unique ID to your inventory system
                </p>
              </div>
            </div>
            <div className="flex-shrink-0">
              <Badge 
                variant="secondary" 
                className="bg-primary/15 text-primary border-primary/30 backdrop-blur-sm font-medium px-3 py-1 shadow-sm"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-primary mr-2 animate-pulse" />
                New Item Mode
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="glass-effect rounded-xl p-6 backdrop-blur-md">
        <div className="flex items-center justify-between mb-6">
          {sections.map((section, index) => (
            <div key={section.id} className="flex items-center flex-1">
              <div className="flex items-center gap-4">
                <div className={`
                  relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
                  ${activeSection === section.id 
                    ? 'bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-glow' 
                    : isBasicComplete && section.id === 'basic' || isLocationsComplete && section.id === 'locations'
                    ? 'bg-success/20 text-success border border-success/30 backdrop-blur-sm'
                    : 'bg-muted/30 text-muted-foreground border border-border/30'
                  }
                `}>
                  {activeSection === section.id && (
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary to-accent opacity-20 animate-pulse"></div>
                  )}
                  <section.icon className="h-5 w-5 relative z-10" />
                </div>
                <div className="space-y-1">
                  <div className={`font-semibold transition-colors ${
                    activeSection === section.id ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {section.label}
                  </div>
                  <div className="text-xs text-muted-foreground max-w-32">
                    {section.description}
                  </div>
                </div>
              </div>
              {index < sections.length - 1 && (
                <div className="flex-1 mx-6">
                  <div className="h-px bg-gradient-to-r from-border via-primary/30 to-border"></div>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="flex gap-2">
          <Button
            variant={activeSection === 'basic' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveSection('basic')}
            disabled={isLoading}
            className={activeSection === 'basic' ? 'btn-primary-gradient' : 'hover:bg-muted/50'}
          >
            Item Details
          </Button>
          <Button
            variant={activeSection === 'locations' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveSection('locations')}
            disabled={!isBasicComplete || isLoading}
            className={activeSection === 'locations' ? 'btn-primary-gradient' : 'hover:bg-muted/50'}
          >
            Locations & Stock
          </Button>
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {activeSection === 'basic' && (
          <BasicInfoSection
            formData={formData}
            updateFormData={updateFormData}
            categories={categories}
            brands={brands}
            errors={errors}
            mode="add"
            onGenerateId={handleGenerateId}
            onNext={() => setActiveSection('locations')}
            onBrandAdded={refreshBrands}
          />
        )}

        {activeSection === 'locations' && (
          <MultiLocationSection
            locations={locations}
            locationEntries={locationEntries}
            onUpdateLocationEntries={setLocationEntries}
            errors={errors}
            onBack={() => setActiveSection('basic')}
          />
        )}

        {/* Action Bar */}
        <div className="glass-effect rounded-xl p-6 backdrop-blur-md border border-border/50">
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="border-border/50 hover:bg-muted/50 btn-modern"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Cancel
            </Button>

            <div className="flex items-center gap-6">
              <div className="text-sm">
                {isFormValid ? (
                  <div className="flex items-center gap-2 text-success">
                    <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
                    <span className="font-medium">Ready to create</span>
                  </div>
                ) : (
                  <span className="text-caption">Complete all sections to create item</span>
                )}
              </div>

              <Button
                type="submit"
                disabled={!isFormValid || isLoading}
                className="min-w-[160px] btn-primary-gradient relative overflow-hidden"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white mr-2" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Create Item
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};