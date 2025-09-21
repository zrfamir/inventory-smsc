import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, LucideIcon } from "lucide-react";
import { ReactNode } from "react";

interface ActionCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  buttonText: string;
  badge?: string;
  badgeVariant?: "default" | "success" | "warning" | "error" | "info";
  colorScheme: "primary" | "success" | "warning" | "error" | "accent";
  features?: string[];
  featureIcons?: LucideIcon[];
  onClick: () => void;
  className?: string;
}

export const ActionCard = ({
  title,
  description,
  icon: Icon,
  buttonText,
  badge,
  badgeVariant = "default",
  colorScheme,
  features,
  featureIcons,
  onClick,
  className = ""
}: ActionCardProps) => {
  const getColorClasses = (scheme: string) => {
    switch (scheme) {
      case "success":
        return {
          card: "bg-success/5 border-success/20 hover:border-success/40 hover:shadow-success/20",
          icon: "bg-success/10 border-success/20 text-success group-hover:bg-success/20",
          title: "text-success",
          features: "text-success/70",
          button: "btn-primary-gradient hover:shadow-glow",
          glow: "from-success/20 to-success/10"
        };
      case "error":
        return {
          card: "bg-destructive/5 border-destructive/20 hover:border-destructive/40 hover:shadow-destructive/20",
          icon: "bg-destructive/10 border-destructive/20 text-destructive group-hover:bg-destructive/20",
          title: "text-destructive",
          features: "text-destructive/70",
          button: "btn-outline hover:bg-destructive/10 hover:border-destructive/40",
          glow: "from-destructive/20 to-destructive/10"
        };
      case "primary":
        return {
          card: "bg-primary/5 border-primary/20 hover:border-primary/40 hover:shadow-primary/20",
          icon: "bg-primary/10 border-primary/20 text-primary group-hover:bg-primary/20",
          title: "text-primary",
          features: "text-primary/70",
          button: "btn-primary-gradient hover:shadow-glow",
          glow: "from-primary/20 to-primary/10"
        };
      case "accent":
        return {
          card: "bg-accent/5 border-accent/20 hover:border-accent/40 hover:shadow-accent/20",
          icon: "bg-accent/10 border-accent/20 text-accent group-hover:bg-accent/20",
          title: "text-accent",
          features: "text-accent/70",
          button: "btn-outline hover:bg-accent/10 hover:border-accent/40",
          glow: "from-accent/20 to-accent/10"
        };
      default:
        return {
          card: "bg-card border-border hover:border-border/60 hover:shadow-md",
          icon: "bg-muted/20 border-border text-foreground",
          title: "text-foreground",
          features: "text-muted-foreground",
          button: "btn-primary-gradient hover:shadow-glow",
          glow: "from-muted/20 to-muted/10"
        };
    }
  };

  const colors = getColorClasses(colorScheme);

  return (
    <Card 
      className={`relative group cursor-pointer card-interactive hover:shadow-lg transition-all duration-300 ${colors.card} ${className}`}
      onClick={onClick}
    >
      {/* Hover glow effect */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.glow} rounded-lg blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10`}></div>
      
      <div className="relative p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl border transition-all duration-300 group-hover:scale-110 ${colors.icon}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h3 className={`heading-lg font-semibold ${colors.title}`}>
                {title}
              </h3>
              {badge && (
                <Badge className={`status-${badgeVariant}`}>
                  {badge}
                </Badge>
              )}
            </div>
            <p className="text-body text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        {/* Features */}
        {features && features.length > 0 && (
          <div className="space-y-3">
            {features.map((feature, index) => {
              const FeatureIcon = featureIcons?.[index];
              return (
                <div key={index} className={`flex items-center gap-3 ${colors.features}`}>
                  {FeatureIcon && <FeatureIcon className="h-4 w-4" />}
                  <span className="text-sm">{feature}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Action Button */}
        <Button 
          className={`w-full transition-all duration-300 ${colors.button}`}
          size="lg"
        >
          {buttonText}
          <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </Card>
  );
};