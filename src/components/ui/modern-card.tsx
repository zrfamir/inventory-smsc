import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InfoTooltip } from "./info-tooltip";

interface ModernCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "interactive" | "glass";
  title?: string;
  description?: string;
  descriptionTooltip?: string;
  headerActions?: React.ReactNode;
}

const ModernCard = forwardRef<HTMLDivElement, ModernCardProps>(
  ({ className, variant = "default", title, description, descriptionTooltip, headerActions, children, ...props }, ref) => {
    const variantClasses = {
      default: "card-modern",
      elevated: "card-elevated", 
      interactive: "card-interactive",
      glass: "card-glass"
    };

    return (
      <Card 
        ref={ref} 
        className={cn(variantClasses[variant], className)} 
        {...props}
      >
        {(title || headerActions) && (
          <CardHeader>
            <div className="flex items-center justify-between">
              {title && (
                <div className="flex items-center gap-2">
                  <CardTitle className="heading-secondary">{title}</CardTitle>
                  {(description || descriptionTooltip) && (
                    <InfoTooltip content={descriptionTooltip || description} />
                  )}
                </div>
              )}
              {headerActions}
            </div>
          </CardHeader>
        )}
        <CardContent className={title || headerActions ? "pt-0" : undefined}>
          {children}
        </CardContent>
      </Card>
    );
  }
);

ModernCard.displayName = "ModernCard";

export { ModernCard };