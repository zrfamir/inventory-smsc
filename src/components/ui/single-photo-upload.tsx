import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface SinglePhotoUploadProps {
  photo?: string;
  onChange: (photo: string | null) => void;
  maxSizeKB?: number;
  className?: string;
  label?: string;
}

const compressImage = (file: File, maxSizeKB: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1200;
      const maxHeight = 900;
      let { width, height } = img;
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }
      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);
      let quality = 0.9;
      let dataUrl = canvas.toDataURL("image/jpeg", quality);
      while (dataUrl.length > maxSizeKB * 1024 * 1.37 && quality > 0.1) {
        quality -= 0.1;
        dataUrl = canvas.toDataURL("image/jpeg", quality);
      }
      if (dataUrl.length > maxSizeKB * 1024 * 1.37) {
        reject(new Error("Image too large even after compression"));
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};

export const SinglePhotoUpload = ({
  photo,
  onChange,
  maxSizeKB = 500,
  className,
  label = "photo",
}: SinglePhotoUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file", variant: "destructive" });
      return;
    }
    setIsProcessing(true);
    try {
      const dataUrl = await compressImage(file, maxSizeKB);
      onChange(dataUrl);
      toast({ title: "Photo uploaded", description: `${label} saved successfully.` });
    } catch (err) {
      toast({ title: "Upload failed", description: err instanceof Error ? err.message : "Could not process image", variant: "destructive" });
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
      {photo ? (
        <div className="relative h-10 w-10 rounded-md overflow-hidden border border-border shrink-0 group">
          <img src={photo} alt={label} className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="h-10 w-10 rounded-md border border-dashed border-border flex items-center justify-center text-muted-foreground shrink-0">
          <ImageIcon className="h-4 w-4" />
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isProcessing}
        onClick={() => fileInputRef.current?.click()}
        className="h-8"
      >
        <Upload className="h-3.5 w-3.5 mr-1" />
        {photo ? "Replace" : "Upload"}
      </Button>
      {photo && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(null)}
          className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
};