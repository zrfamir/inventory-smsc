
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { Link } from "react-router-dom";

interface EditorActionButtonsProps {
  isNewItem: boolean;
  isLoading?: boolean;
}

export const EditorActionButtons = ({ isNewItem, isLoading = false }: EditorActionButtonsProps) => {
  return (
    <div className="flex justify-end space-x-4">
      <Link to="/">
        <Button variant="outline" className="border-border" disabled={isLoading}>
          Cancel
        </Button>
      </Link>
      <Button 
        type="submit" 
        className="bg-accent text-accent-foreground hover:bg-accent/90"
        disabled={isLoading}
      >
        <Save className="h-4 w-4 mr-2" />
        {isLoading ? 'Saving...' : 'Save Item'}
      </Button>
    </div>
  );
};
