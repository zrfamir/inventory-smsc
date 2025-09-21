
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users } from "lucide-react";

export const UserRolePermissions = () => {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Users className="h-5 w-5 text-accent" />
          <span>User Roles & Permissions</span>
        </CardTitle>
        <CardDescription>
          Manage user access levels and permissions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Default User Role</Label>
            <Select defaultValue="engineer">
              <SelectTrigger className="bg-background border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="engineer">Engineer</SelectItem>
                <SelectItem value="manager">Inventory Manager</SelectItem>
                <SelectItem value="admin">System Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Session Timeout (hours)</Label>
            <Input 
              type="number" 
              defaultValue="8" 
              className="bg-background border-border"
            />
          </div>
        </div>
        <div className="pt-4">
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
            Manage User Permissions
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
