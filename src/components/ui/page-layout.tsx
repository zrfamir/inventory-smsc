import { ReactNode } from "react";
import { AppLayout } from "@/components/navigation/AppLayout";
import { PageHeader } from "@/components/ui/page-header";
import { useLayoutData } from "@/hooks/useLayoutData";

interface PageLayoutProps {
  title: string;
  description?: string;
  descriptionTooltip?: string;
  titleIcon?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
  gradient?: boolean;
  padding?: "none" | "default" | "compact";
}

export const PageLayout = ({ 
  title, 
  description, 
  descriptionTooltip, 
  titleIcon,
  headerActions,
  children, 
  gradient = true,
  padding = "default"
}: PageLayoutProps) => {
  const { totalItems } = useLayoutData();

  const paddingClasses = {
    none: "",
    default: "page-container",
    compact: "container mx-auto px-4 py-6"
  };

  return (
    <AppLayout totalItems={totalItems}>
      <div className={gradient ? "min-h-screen bg-gradient-to-br from-background via-background to-card/30" : "min-h-screen bg-background"}>
        <div className={paddingClasses[padding]}>
          <div className="space-y-2xl animate-fade-slide-in">
            <PageHeader 
              title={title}
              description={description}
              descriptionTooltip={descriptionTooltip || description}
              titleIcon={titleIcon}
              headerActions={headerActions}
            />
            {children}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};