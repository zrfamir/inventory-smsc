import { useState, useEffect } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { userService } from "@/services/userService";

interface ModernSidebarUserMenuProps {
  isCollapsed: boolean;
}

export const ModernSidebarUserMenu = ({ isCollapsed }: ModernSidebarUserMenuProps) => {
  const [currentUser, setCurrentUser] = useState(() => userService.getCurrentUser());

  useEffect(() => {
    // Check for user changes periodically or on focus
    const checkUser = () => {
      const user = userService.getCurrentUser();
      setCurrentUser(user);
    };

    // Check immediately
    checkUser();

    // Check when window gains focus (useful when user returns from another tab)
    window.addEventListener('focus', checkUser);

    // Optional: Check periodically (every 5 seconds)
    const interval = setInterval(checkUser, 5000);

    return () => {
      window.removeEventListener('focus', checkUser);
      clearInterval(interval);
    };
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
      <div className="p-3 flex justify-center">
        <div 
          className="w-12 h-12 p-0 rounded-xl"
          title={`Current user: ${currentUser.name}`}
        >
          <Avatar className="h-10 w-10 ring-2 ring-primary/20">
            <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
              {getInitials(currentUser.name)}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="w-full h-auto p-3 rounded-xl bg-muted/20">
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
        </div>
      </div>
    </div>
  );
};