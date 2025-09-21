import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User } from "lucide-react";
import { userService } from "@/services/userService";
import { toast } from "sonner";

interface UserIdentificationDialogProps {
  open: boolean;
  onUserSet: (userName: string) => void;
}

export const UserIdentificationDialog = ({ open, onUserSet }: UserIdentificationDialogProps) => {
  const [userName, setUserName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userName.trim()) {
      toast.error("Please enter your name");
      return;
    }

    if (userName.trim().length < 2) {
      toast.error("Name must be at least 2 characters long");
      return;
    }

    setIsSubmitting(true);
    
    try {
      userService.setCurrentUser(userName.trim());
      onUserSet(userName.trim());
      toast.success(`Welcome, ${userName.trim()}!`);
    } catch (error) {
      toast.error("Failed to set user name");
      console.error("Error setting user:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-xl">Welcome to Inventory System</DialogTitle>
          <DialogDescription className="text-base">
            Please enter your name to continue. This helps us track who is using the system for audit purposes.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div className="space-y-2">
            <Label htmlFor="userName" className="text-sm font-medium">
              Your Name
            </Label>
            <Input
              id="userName"
              type="text"
              placeholder="Enter your full name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full"
              disabled={isSubmitting}
              autoFocus
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting || !userName.trim()}
          >
            {isSubmitting ? "Setting up..." : "Continue"}
          </Button>
        </form>
        
        <p className="text-xs text-muted-foreground text-center mt-4">
          Your name will be stored locally on this device and used to track inventory activities.
        </p>
      </DialogContent>
    </Dialog>
  );
};