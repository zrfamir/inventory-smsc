import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, LogOut, Settings } from "lucide-react";
import { userService } from "@/services/userService";
import { UserIdentificationDialog } from "./UserIdentificationDialog";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export const UserMenuDropdown = () => {
  const [showUserDialog, setShowUserDialog] = useState(false);
  const navigate = useNavigate();
  const currentUser = userService.getCurrentUser();

  if (!currentUser) {
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSwitchUser = () => {
    setShowUserDialog(true);
  };

  const handleUserSet = (userName: string) => {
    setShowUserDialog(false);
    toast.success(`Switched to ${userName}`);
    // Update last active time
    userService.updateLastActive();
  };

  const handleGoToSettings = () => {
    navigate('/settings');
  };

  const formatLastActive = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return "Active now";
    if (diffMinutes < 60) return `Active ${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `Active ${Math.floor(diffMinutes / 60)}h ago`;
    return `Active ${date.toLocaleDateString()}`;
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 gap-2 px-2 hover:bg-muted/50">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                {getInitials(currentUser.name)}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs font-medium hidden sm:inline-block max-w-24 truncate">
              {currentUser.name}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <div className="flex items-center gap-2 p-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-sm bg-primary text-primary-foreground">
                {getInitials(currentUser.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <p className="text-sm font-medium">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatLastActive(currentUser.lastActive)}
              </p>
            </div>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSwitchUser} className="text-sm">
            <LogOut className="mr-2 h-4 w-4" />
            Switch User
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleGoToSettings} className="text-sm">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UserIdentificationDialog 
        open={showUserDialog} 
        onUserSet={handleUserSet}
      />
    </>
  );
};