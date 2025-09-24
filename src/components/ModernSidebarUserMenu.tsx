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
                className="w-12 h-12 p-0 rounded-2xl hover:bg-accent/50 transition-all duration-300 hover:scale-105 relative group"
                title={`Current user: ${currentUser.name}`}
              >
                <Avatar className="h-10 w-10 ring-2 ring-primary/30 group-hover:ring-primary/50 transition-all duration-300">
                  <AvatarFallback className="text-sm font-bold bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground">
                    {getInitials(currentUser.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-background animate-pulse" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              side="right" 
              align="start" 
              className="w-80 z-50 bg-card/95 backdrop-blur-xl border-2 border-border/50 shadow-2xl rounded-2xl overflow-hidden animate-in slide-in-from-left-2 duration-300"
            >
              <div className="bg-gradient-to-r from-primary/5 to-primary/10 p-6 border-b border-border/30">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Avatar className="h-14 w-14 ring-3 ring-primary/30 shadow-lg">
                      <AvatarFallback className="text-lg font-bold bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground">
                        {getInitials(currentUser.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-3 border-background animate-pulse shadow-sm" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-lg font-bold text-foreground tracking-tight">{currentUser.name}</p>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-sm" />
                      <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                        {formatLastActive(currentUser.lastActive)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-2">
                <DropdownMenuItem 
                  onClick={handleSwitchUser} 
                  className="p-4 rounded-xl hover:bg-accent/50 transition-all duration-200 cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-muted/50 group-hover:bg-primary/10 transition-colors duration-200">
                      <LogOut className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-foreground">Switch User</span>
                      <span className="text-xs text-muted-foreground">Change to a different user account</span>
                    </div>
                  </div>
                </DropdownMenuItem>
              </div>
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
              className="w-full h-auto p-4 rounded-2xl hover:bg-accent/50 transition-all duration-300 hover:scale-[1.02] group relative"
            >
              <div className="flex items-center gap-4 w-full">
                <div className="relative">
                  <Avatar className="h-12 w-12 ring-3 ring-primary/30 group-hover:ring-primary/50 flex-shrink-0 transition-all duration-300 shadow-lg">
                    <AvatarFallback className="text-base font-bold bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground">
                      {getInitials(currentUser.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-background animate-pulse shadow-sm" />
                </div>
                
                <div className="flex flex-col items-start flex-1 min-w-0 gap-1">
                  <p className="text-base font-bold text-foreground truncate w-full text-left tracking-tight">
                    {currentUser.name}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-sm" />
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {formatLastActive(currentUser.lastActive)}
                    </p>
                  </div>
                </div>
                
                <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0 transition-all duration-300 group-hover:rotate-180 group-hover:text-primary" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            side="right" 
            align="start" 
            className="w-80 z-50 bg-card/95 backdrop-blur-xl border-2 border-border/50 shadow-2xl rounded-2xl overflow-hidden animate-in slide-in-from-left-2 duration-300"
          >
            <div className="bg-gradient-to-r from-primary/5 to-primary/10 p-6 border-b border-border/30">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar className="h-14 w-14 ring-3 ring-primary/30 shadow-lg">
                    <AvatarFallback className="text-lg font-bold bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground">
                      {getInitials(currentUser.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-3 border-background animate-pulse shadow-sm" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-bold text-foreground tracking-tight">{currentUser.name}</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-sm" />
                    <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                      {formatLastActive(currentUser.lastActive)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-2">
              <DropdownMenuItem 
                onClick={handleSwitchUser} 
                className="p-4 rounded-xl hover:bg-accent/50 transition-all duration-200 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted/50 group-hover:bg-primary/10 transition-colors duration-200">
                    <LogOut className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-foreground">Switch User</span>
                    <span className="text-xs text-muted-foreground">Change to a different user account</span>
                  </div>
                </div>
              </DropdownMenuItem>
            </div>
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