
import { Settings2 } from "lucide-react";
import { PageLayout } from "@/components/ui/page-layout";
import { ExcelImportExport } from "@/components/settings/ExcelImportExport";
import { DataManagement } from "@/components/settings/DataManagement";

const Settings = () => {
  return (
    <PageLayout 
      title="Settings"
      descriptionTooltip="Manage system preferences and configurations including data import/export, location management, and system data operations."
      titleIcon={<Settings2 className="h-8 w-8 text-muted-foreground" />}
    >
      <div className="space-y-2xl">
        <DataManagement />
        <ExcelImportExport />
      </div>
    </PageLayout>
  );
};

export default Settings;
