import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface InfoTooltipProps {
  content: string;
  className?: string;
  iconSize?: number;
  side?: "top" | "bottom" | "left" | "right";
}

export function InfoTooltip({ 
  content, 
  className, 
  iconSize = 14, 
  side = "top" 
}: InfoTooltipProps) {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={cn(
              "inline-flex items-center justify-center rounded-full",
              "text-muted-foreground hover:text-foreground",
              "transition-colors duration-200",
              "focus:outline-none focus:ring-2 focus:ring-primary/20",
              "hover:bg-muted/50",
              className
            )}
            style={{ width: iconSize + 8, height: iconSize + 8 }}
          >
            <Info size={iconSize} />
          </button>
        </TooltipTrigger>
        <TooltipContent 
          side={side}
          className="max-w-xs text-xs leading-relaxed"
          sideOffset={8}
        >
          <p>{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}