import { cn } from "@/lib/utils";
import { InfoTooltip } from "./info-tooltip";

interface SectionHeaderProps {
  title: string;
  description?: string;
  descriptionTooltip?: string;
  className?: string;
  children?: React.ReactNode;
}

export function SectionHeader({ 
  title, 
  description, 
  descriptionTooltip,
  className,
  children 
}: SectionHeaderProps) {
  const tooltipContent = descriptionTooltip || description;
  
  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="heading-secondary">{title}</h3>
          {tooltipContent && (
            <InfoTooltip content={tooltipContent} />
          )}
        </div>
        {children}
      </div>
    </div>
  );
}