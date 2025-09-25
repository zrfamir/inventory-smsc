import { useState, useEffect } from "react";
import { UserIdentificationDialog } from "./UserIdentificationDialog";
import { userService } from "@/services/userService";

interface AppWrapperProps {
  children: React.ReactNode;
}

export const AppWrapper = ({ children }: AppWrapperProps) => {
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Check if user is already set
    const isUserSet = userService.isUserSet();
    
    if (!isUserSet) {
      setShowUserDialog(true);
    } else {
      // Update last active time for existing user
      userService.updateLastActive();
    }
    
    setIsInitialized(true);
  }, []);

  const handleUserSet = (userName: string) => {
    setShowUserDialog(false);
    // Update last active time
    userService.updateLastActive();
  };

  const handleUserChange = () => {
    setShowUserDialog(true);
    setIsInitialized(false);
    // Reset initialization to properly show user dialog
    setTimeout(() => setIsInitialized(true), 100);
  };

  // Don't render anything until we've checked user status
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <UserIdentificationDialog 
        open={showUserDialog} 
        onUserSet={handleUserSet}
      />
      {children}
    </>
  );
};