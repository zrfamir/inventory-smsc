import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Plus } from "lucide-react";
import { localBrandService } from "@/services/localStorage/localBrandService";
import { useToast } from "@/hooks/use-toast";

interface AddBrandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingBrands: string[];
  onBrandAdded: (brand: string) => void;
}

export const AddBrandDialog = ({
  open,
  onOpenChange,
  existingBrands,
  onBrandAdded
}: AddBrandDialogProps) => {
  const [brandName, setBrandName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  const validateBrandName = (name: string): string | null => {
    const trimmedName = name.trim();
    
    if (!trimmedName) {
      return "Brand name is required";
    }
    
    if (trimmedName.length < 2) {
      return "Brand name must be at least 2 characters long";
    }
    
    if (trimmedName.length > 50) {
      return "Brand name must be less than 50 characters";
    }
    
    // Check for duplicate (case-insensitive)
    const duplicate = existingBrands.find(
      brand => brand.toLowerCase() === trimmedName.toLowerCase()
    );
    
    if (duplicate) {
      return `Brand "${duplicate}" already exists`;
    }
    
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationError = validateBrandName(brandName);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const trimmedName = brandName.trim();
      await localBrandService.addBrand(trimmedName);
      
      toast({
        title: "Brand Added",
        description: `"${trimmedName}" has been added successfully.`,
      });

      onBrandAdded(trimmedName);
      setBrandName("");
      onOpenChange(false);
    } catch (err) {
      console.error("Error adding brand:", err);
      setError("Failed to add brand. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setBrandName("");
    setError("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add New Brand
          </DialogTitle>
          <DialogDescription>
            Create a new brand that will be available for all inventory items.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="brandName">Brand Name</Label>
            <Input
              id="brandName"
              value={brandName}
              onChange={(e) => {
                setBrandName(e.target.value);
                if (error) setError("");
              }}
              placeholder="Enter brand name"
              className={error ? "border-red-500" : ""}
              disabled={isLoading}
              autoFocus
            />
            {error && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !brandName.trim()}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Adding...
                </div>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Brand
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};