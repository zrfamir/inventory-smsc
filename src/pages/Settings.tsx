
import { Settings2 } from "lucide-react";
import { PageLayout } from "@/components/ui/page-layout";
import { ExcelImportExport } from "@/components/settings/ExcelImportExport";
import { DataManagement } from "@/components/settings/DataManagement";
import { UserProfileCard } from "@/components/UserProfileCard";
import { CurrencySettings } from "@/components/settings/CurrencySettings";
import { CategoryPrefixSettings } from "@/components/settings/CategoryPrefixSettings";
import { useState } from "react";

const Settings = () => {
  const [, forceUpdate] = useState({});

  const handleUserChange = () => {
    // Force component re-render when user changes
    forceUpdate({});
    // Reload the page to ensure user dialog shows
    window.location.reload();
  };

  return (
    <PageLayout 
      title="Settings"
      descriptionTooltip="Manage system preferences and configurations including data import/export, location management, and system data operations."
      titleIcon={<Settings2 className="h-8 w-8 text-muted-foreground" />}
    >
      <div className="space-y-2xl">
        <UserProfileCard onUserChange={handleUserChange} />
        <CurrencySettings />
        <CategoryPrefixSettings />
        <DataManagement />
        <ExcelImportExport />
      </div>
    </PageLayout>
  );
};

export default Settings;
