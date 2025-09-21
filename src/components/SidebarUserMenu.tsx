import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, LogOut, Settings, ChevronDown } from "lucide-react";
import { userService } from "@/services/userService";
import { UserIdentificationDialog } from "./UserIdentificationDialog";
import { toast } from "sonner";

interface SidebarUserMenuProps {
  isCollapsed: boolean;
}

export const SidebarUserMenu = ({ isCollapsed }: SidebarUserMenuProps) => {
  const [showUserDialog, setShowUserDialog] = useState(false);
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
    userService.updateLastActive();
  };

  const formatLastActive = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return "Active now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  if (isCollapsed) {
    // Collapsed view - just avatar with tooltip
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full h-12 p-0 hover:bg-muted/50 justify-center"
              title={`Current user: ${currentUser.name}`}
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-sm bg-primary text-primary-foreground">
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" className="w-56 z-50 bg-background border shadow-lg">
            <div className="flex items-center gap-3 p-3">
              <Avatar className="h-10 w-10">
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
          </DropdownMenuContent>
        </DropdownMenu>

        <UserIdentificationDialog 
          open={showUserDialog} 
          onUserSet={handleUserSet}
        />
      </>
    );
  }

  // Expanded view - full user card
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="w-full h-auto p-3 hover:bg-muted/50 justify-start"
          >
            <div className="flex items-center gap-3 w-full">
              <Avatar className="h-8 w-8 flex-shrink-0">
                <AvatarFallback className="text-sm bg-primary text-primary-foreground">
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start flex-1 min-w-0">
                <p className="text-sm font-medium truncate w-full text-left">
                  {currentUser.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatLastActive(currentUser.lastActive)}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 flex-shrink-0 opacity-50" />
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" className="w-56 z-50 bg-background border shadow-lg">
          <div className="flex items-center gap-3 p-3">
            <Avatar className="h-10 w-10">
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
        </DropdownMenuContent>
      </DropdownMenu>

      <UserIdentificationDialog 
        open={showUserDialog} 
        onUserSet={handleUserSet}
      />
    </>
  );
};