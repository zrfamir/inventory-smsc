import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MapPin, ImageOff } from "lucide-react";
import { inventoryDataService } from "@/services/inventoryDataService";

interface LocationPhotoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locationName: string;
  subLocationName?: string;
}

export const LocationPhotoDialog = ({
  open,
  onOpenChange,
  locationName,
  subLocationName,
}: LocationPhotoDialogProps) => {
  const all = inventoryDataService.getLocations();
  const location =
    all.find((l) => l.name === locationName) ||
    all.find((l) => l.id === locationName);
  const photo = subLocationName
    ? location?.subLocationPhotos?.[subLocationName]
    : location?.photo;

  const title = subLocationName
    ? `${locationName} • ${subLocationName}`
    : locationName;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            {title}
          </DialogTitle>
        </DialogHeader>
        {photo ? (
          <img
            src={photo}
            alt={title}
            className="w-full max-h-[70vh] object-contain rounded-md border border-border bg-muted"
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3 border border-dashed border-border rounded-md">
            <ImageOff className="h-10 w-10" />
            <p className="text-sm">No photo available for this {subLocationName ? "sub-location" : "location"}.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};