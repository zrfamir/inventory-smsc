import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, LogOut, Clock } from "lucide-react";
import { userService } from "@/services/userService";
import { toast } from "sonner";

interface UserProfileCardProps {
  onUserChange: () => void;
}

export const UserProfileCard = ({ onUserChange }: UserProfileCardProps) => {
  const currentUser = userService.getCurrentUser();

  if (!currentUser) {
    return null;
  }

  const handleLogout = () => {
    userService.clearCurrentUser();
    toast.success("User logged out successfully");
    onUserChange();
  };

  const formatLastActive = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card className="bg-primary/5 border-primary/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">{currentUser.name}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Active {formatLastActive(currentUser.lastActive)}</span>
                <Badge variant="secondary" className="text-xs">
                  Current User
                </Badge>
              </div>
            </div>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            Switch User
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};