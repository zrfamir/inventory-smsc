import { Settings2, Database, HardDrive, User, Wrench } from "lucide-react";
import { PageLayout } from "@/components/ui/page-layout";
import { UnifiedImportExport } from "@/components/settings/UnifiedImportExport";
import { DataManagement } from "@/components/settings/DataManagement";
import { UserProfileCard } from "@/components/UserProfileCard";
import { CategoryPrefixSettings } from "@/components/settings/CategoryPrefixSettings";
import { GoogleDriveSection } from "@/components/settings/GoogleDriveSection";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Settings = () => {
  const [, forceUpdate] = useState({});

  const handleUserChange = () => {
    forceUpdate({});
    window.location.reload();
  };

  return (
    <PageLayout 
      title="Settings"
      descriptionTooltip="Manage your profile, data, and preferences."
      titleIcon={<Settings2 className="h-6 w-6 text-muted-foreground" />}
    >
      <div className="max-w-4xl mx-auto">
        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="w-full justify-start gap-1 bg-muted/50 p-1 rounded-xl h-auto flex-wrap">
            <TabsTrigger 
              value="profile" 
              className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg px-4 py-2.5 text-sm"
            >
              <User className="h-4 w-4" />
              <span>Profile</span>
            </TabsTrigger>
            <TabsTrigger 
              value="backup" 
              className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg px-4 py-2.5 text-sm"
            >
              <HardDrive className="h-4 w-4" />
              <span>Backup</span>
            </TabsTrigger>
            <TabsTrigger 
              value="data" 
              className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg px-4 py-2.5 text-sm"
            >
              <Database className="h-4 w-4" />
              <span>Data</span>
            </TabsTrigger>
            <TabsTrigger 
              value="advanced" 
              className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg px-4 py-2.5 text-sm"
            >
              <Wrench className="h-4 w-4" />
              <span>Advanced</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-6 space-y-4 animate-fade-slide-in">
            <UserProfileCard onUserChange={handleUserChange} />
          </TabsContent>

          <TabsContent value="backup" className="mt-6 space-y-4 animate-fade-slide-in">
            <GoogleDriveSection />
          </TabsContent>

          <TabsContent value="data" className="mt-6 space-y-4 animate-fade-slide-in">
            <DataManagement />
            <UnifiedImportExport />
          </TabsContent>

          <TabsContent value="advanced" className="mt-6 space-y-4 animate-fade-slide-in">
            <CategoryPrefixSettings />
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
};

export default Settings;
