import { Settings2, User, Hash, Database, FileSpreadsheet, Cloud, Table2 } from "lucide-react";
import { PageLayout } from "@/components/ui/page-layout";
import { UnifiedImportExport } from "@/components/settings/UnifiedImportExport";
import { DataManagement } from "@/components/settings/DataManagement";
import { UserProfileCard } from "@/components/UserProfileCard";
import { CategoryPrefixSettings } from "@/components/settings/CategoryPrefixSettings";
import { GoogleDriveBackup } from "@/components/settings/GoogleDriveBackup";
import { GoogleSheetsSync } from "@/components/settings/GoogleSheetsSync";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
      descriptionTooltip="Manage system preferences and configurations including user profile, category prefixes, data management, and import/export operations."
      titleIcon={<Settings2 className="h-8 w-8 text-muted-foreground" />}
    >
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-6 mb-6">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="prefixes" className="flex items-center gap-2">
            <Hash className="h-4 w-4" />
            <span className="hidden sm:inline">ID Prefixes</span>
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            <span className="hidden sm:inline">Data</span>
          </TabsTrigger>
          <TabsTrigger value="backup" className="flex items-center gap-2">
            <Cloud className="h-4 w-4" />
            <span className="hidden sm:inline">Backup</span>
          </TabsTrigger>
          <TabsTrigger value="sheets" className="flex items-center gap-2">
            <Table2 className="h-4 w-4" />
            <span className="hidden sm:inline">Sheets</span>
          </TabsTrigger>
          <TabsTrigger value="excel" className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            <span className="hidden sm:inline">Import/Export</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <UserProfileCard onUserChange={handleUserChange} />
        </TabsContent>

        <TabsContent value="prefixes" className="space-y-4">
          <CategoryPrefixSettings />
        </TabsContent>

        <TabsContent value="data" className="space-y-4">
          <DataManagement />
        </TabsContent>

        <TabsContent value="backup" className="space-y-4">
          <GoogleDriveBackup />
        </TabsContent>

        <TabsContent value="sheets" className="space-y-4">
          <GoogleSheetsSync />
        </TabsContent>

        <TabsContent value="excel" className="space-y-4">
          <UnifiedImportExport />
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
};

export default Settings;
