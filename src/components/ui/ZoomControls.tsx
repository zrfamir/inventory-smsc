import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ZoomIn, ZoomOut, RotateCcw, Maximize2 } from "lucide-react";

const ZOOM_STORAGE_KEY = 'app_zoom_level';
const MIN_ZOOM = 50;
const MAX_ZOOM = 150;
const DEFAULT_ZOOM = 100;

export const ZoomControls = () => {
  const [zoomLevel, setZoomLevel] = useState<number>(() => {
    const stored = localStorage.getItem(ZOOM_STORAGE_KEY);
    return stored ? parseInt(stored, 10) : DEFAULT_ZOOM;
  });

  useEffect(() => {
    document.documentElement.style.fontSize = `${zoomLevel}%`;
    localStorage.setItem(ZOOM_STORAGE_KEY, zoomLevel.toString());
  }, [zoomLevel]);

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 10, MAX_ZOOM));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 10, MIN_ZOOM));
  };

  const handleReset = () => {
    setZoomLevel(DEFAULT_ZOOM);
  };

  const handleSliderChange = (value: number[]) => {
    setZoomLevel(value[0]);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Maximize2 className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="end">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Zoom Level</span>
            <span className="text-xs text-muted-foreground">{zoomLevel}%</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={handleZoomOut}
              disabled={zoomLevel <= MIN_ZOOM}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </Button>
            
            <Slider
              value={[zoomLevel]}
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={5}
              onValueChange={handleSliderChange}
              className="flex-1"
            />
            
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={handleZoomIn}
              disabled={zoomLevel >= MAX_ZOOM}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </Button>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="w-full text-xs"
            disabled={zoomLevel === DEFAULT_ZOOM}
          >
            <RotateCcw className="h-3 w-3 mr-1.5" />
            Reset to {DEFAULT_ZOOM}%
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
