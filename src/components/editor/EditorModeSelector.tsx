import { Sparkles, MapPin } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { ActionCard } from "@/components/ui/action-card";

interface EditorModeSelectorProps {
  onSelectCreateNew: () => void;
  onSelectAddToExisting: () => void;
}

export const EditorModeSelector = ({ onSelectCreateNew, onSelectAddToExisting }: EditorModeSelectorProps) => {
  return (
    <div className="max-w-5xl mx-auto space-y-3xl animate-fade-slide-in">
      <PageHeader 
        title="Inventory Editor"
        descriptionTooltip="Choose how you'd like to manage your inventory items. Create new items with unique IDs or add existing items to new locations."
      />

      {/* Mode Selection Cards */}
      <div className="grid lg:grid-cols-2 gap-lg">
        <ActionCard
          title="Create New Item"
          description="Add completely new items with unique auto-generated IDs to your inventory system"
          icon={Sparkles}
          buttonText="Create New Item"
          colorScheme="primary"
          onClick={onSelectCreateNew}
        />

        <ActionCard
          title="Add to Existing Item"
          description="Add existing items to new locations for multi-location inventory management"
          icon={MapPin}
          buttonText="Add to Existing"
          colorScheme="accent"
          onClick={onSelectAddToExisting}
        />
      </div>
    </div>
  );
};