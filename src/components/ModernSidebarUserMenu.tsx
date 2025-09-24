import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, Settings, ChevronDown, User } from "lucide-react";
import { userService } from "@/services/userService";
import { UserIdentificationDialog } from "./UserIdentificationDialog";
import { toast } from "sonner";

interface ModernSidebarUserMenuProps {
  isCollapsed: boolean;
}

export const ModernSidebarUserMenu = ({ isCollapsed }: ModernSidebarUserMenuProps) => {
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => userService.getCurrentUser());

  useEffect(() => {
    const user = userService.getCurrentUser();
    setCurrentUser(user);
  }, []);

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
    // Update the local state instead of calling updateLastActive which causes re-renders
    const updatedUser = userService.getCurrentUser();
    setCurrentUser(updatedUser);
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
    return (
      <>
        <div className="p-3 flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-12 h-12 p-0 rounded-xl hover:bg-muted/50 transition-all duration-200 hover:scale-105"
                title={`Current user: ${currentUser.name}`}
              >
                <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                  <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                    {getInitials(currentUser.name)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              side="right" 
              align="start" 
              className="w-72 z-50 bg-background/95 backdrop-blur-sm border shadow-lg animate-scale-in"
            >
              <div className="flex items-center gap-3 p-4">
                <Avatar className="h-12 w-12 ring-2 ring-primary/20">
                  <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                    {getInitials(currentUser.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <p className="text-sm font-semibold text-foreground">{currentUser.name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    {formatLastActive(currentUser.lastActive)}
                  </p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={handleSwitchUser} 
                className="text-sm hover:bg-muted/50 transition-colors duration-200"
              >
                <LogOut className="mr-3 h-4 w-4" />
                Switch User
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <UserIdentificationDialog 
          open={showUserDialog} 
          onUserSet={handleUserSet}
        />
      </>
    );
  }

  return (
    <>
      <div className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full h-auto p-3 rounded-xl hover:bg-muted/50 transition-all duration-200 hover:scale-[1.02]"
            >
              <div className="flex items-center gap-3 w-full">
                <Avatar className="h-10 w-10 ring-2 ring-primary/20 flex-shrink-0">
                  <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                    {getInitials(currentUser.name)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex flex-col items-start flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate w-full text-left">
                    {currentUser.name}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    {formatLastActive(currentUser.lastActive)}
                  </p>
                </div>
                
                <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0 transition-transform duration-200 group-hover:rotate-180" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            side="right" 
            align="start" 
            className="w-72 z-50 bg-background/95 backdrop-blur-sm border shadow-lg animate-scale-in"
          >
            <div className="flex items-center gap-3 p-4">
              <Avatar className="h-12 w-12 ring-2 ring-primary/20">
                <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <p className="text-sm font-semibold text-foreground">{currentUser.name}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  {formatLastActive(currentUser.lastActive)}
                </p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={handleSwitchUser} 
              className="text-sm hover:bg-muted/50 transition-colors duration-200"
            >
              <LogOut className="mr-3 h-4 w-4" />
              Switch User
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <UserIdentificationDialog 
        open={showUserDialog} 
        onUserSet={handleUserSet}
      />
    </>
  );
};