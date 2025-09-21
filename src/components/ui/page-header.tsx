import { cn } from "@/lib/utils";
import { InfoTooltip } from "./info-tooltip";

interface PageHeaderProps {
  title: string;
  description?: string;
  descriptionTooltip?: string;
  titleIcon?: React.ReactNode;
  headerActions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export function PageHeader({ 
  title, 
  description, 
  descriptionTooltip,
  titleIcon,
  headerActions,
  className,
  children 
}: PageHeaderProps) {
  const tooltipContent = descriptionTooltip || description;
  
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {titleIcon}
          <div className="flex items-center gap-2">
            <h1 className="heading-primary">{title}</h1>
            {tooltipContent && (
              <InfoTooltip content={tooltipContent} />
            )}
          </div>
        </div>
        {headerActions || children}
      </div>
      {description && !descriptionTooltip && (
        <p className="text-body text-muted-foreground">{description}</p>
      )}
    </div>
  );
}