import { Settings2, Database, HardDrive, FileSpreadsheet } from "lucide-react";
import { PageLayout } from "@/components/ui/page-layout";
import { UnifiedImportExport } from "@/components/settings/UnifiedImportExport";
import { DataManagement } from "@/components/settings/DataManagement";
import { UserProfileCard } from "@/components/UserProfileCard";
import { CategoryPrefixSettings } from "@/components/settings/CategoryPrefixSettings";
import { CloudSyncSection } from "@/components/settings/CloudSyncSection";
import { GoogleSheetsSync } from "@/components/settings/GoogleSheetsSync";
import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const Settings = () => {
  const [, forceUpdate] = useState({});

  const handleUserChange = () => {
    forceUpdate({});
    window.location.reload();
  };

  return (
    <PageLayout 
      title="Settings"
      descriptionTooltip="Manage your profile, data, and backup preferences."
      titleIcon={<Settings2 className="h-6 w-6 text-muted-foreground" />}
    >
      <div className="max-w-3xl mx-auto space-y-4">
        <UserProfileCard onUserChange={handleUserChange} />

        <Accordion type="multiple" defaultValue={["backup"]} className="space-y-3">
          {/* Backup & Restore */}
          <AccordionItem value="backup" className="border rounded-lg bg-card px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <HardDrive className="h-4 w-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-sm">Backup & Restore</p>
                  <p className="text-xs text-muted-foreground">Download backup file or save to Google Drive</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <CloudSyncSection />
            </AccordionContent>
          </AccordionItem>

          {/* Data Management */}
          <AccordionItem value="data" className="border rounded-lg bg-card px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Database className="h-4 w-4 text-accent" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-sm">Data Management</p>
                  <p className="text-xs text-muted-foreground">Import, export & manage inventory data</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 space-y-4">
              <DataManagement />
              <UnifiedImportExport />
            </AccordionContent>
          </AccordionItem>

          {/* Advanced Settings */}
          <AccordionItem value="advanced" className="border rounded-lg bg-card px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <Settings2 className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-sm">Advanced</p>
                  <p className="text-xs text-muted-foreground">ID prefixes, Google Sheets sync & system config</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 space-y-4">
              <CategoryPrefixSettings />
              <GoogleSheetsSync />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </PageLayout>
  );
};

export default Settings;
