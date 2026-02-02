import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  LogIn, LogOut, CheckCircle2, AlertCircle, 
  RefreshCw, User, Settings2, ChevronDown, ChevronUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { googleOAuthService } from "@/services/googleOAuthService";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface GoogleOAuthButtonProps {
  onAuthChange?: (isAuthenticated: boolean) => void;
  compact?: boolean;
}

export const GoogleOAuthButton = ({ onAuthChange, compact = false }: GoogleOAuthButtonProps) => {
  const { toast } = useToast();
  const [settings, setSettings] = useState(googleOAuthService.getSettings());
  const [isLoading, setIsLoading] = useState(false);
  const [showClientIdSetup, setShowClientIdSetup] = useState(false);
  const [clientIdInput, setClientIdInput] = useState(googleOAuthService.getClientId());

  useEffect(() => {
    const unsubscribe = googleOAuthService.subscribe(setSettings);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    onAuthChange?.(googleOAuthService.isAuthenticated());
  }, [settings, onAuthChange]);

  const isAuthenticated = googleOAuthService.isAuthenticated();
  const hasClientId = googleOAuthService.hasClientId();
  const userInfo = googleOAuthService.getUserInfo();

  const handleSignIn = async () => {
    if (!hasClientId) {
      setShowClientIdSetup(true);
      return;
    }

    setIsLoading(true);
    try {
      const result = await googleOAuthService.requestAccessToken();
      if (result.success) {
        toast({
          title: "Connected to Google",
          description: "You can now use Google Drive backup and Sheets sync.",
        });
      } else {
        toast({
          title: "Sign-in Failed",
          description: result.error || "Could not sign in with Google",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Sign-in Error",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await googleOAuthService.logout();
    toast({
      title: "Signed Out",
      description: "Google account disconnected.",
    });
  };

  const handleSaveClientId = () => {
    if (!clientIdInput.trim()) {
      toast({
        title: "Client ID Required",
        description: "Please enter your Google OAuth Client ID.",
        variant: "destructive"
      });
      return;
    }

    googleOAuthService.setClientId(clientIdInput.trim());
    toast({
      title: "Client ID Saved",
      description: "You can now sign in with Google.",
    });
    setShowClientIdSetup(false);
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {isAuthenticated ? (
          <>
            <Badge variant="secondary" className="text-xs bg-success/10 text-success">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {userInfo.email || "Connected"}
            </Badge>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <Button onClick={handleSignIn} disabled={isLoading} size="sm">
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <LogIn className="h-4 w-4 mr-1" />
                Sign in
              </>
            )}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isAuthenticated ? (
        <div className="p-4 rounded-lg bg-success/5 border border-success/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                <User className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="font-medium text-sm">
                  {userInfo.name || "Google Account"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {userInfo.email || "Connected"}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Sign in button */}
          <Button 
            onClick={handleSignIn} 
            disabled={isLoading} 
            className="w-full"
            variant={hasClientId ? "default" : "outline"}
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Sign in with Google
              </>
            )}
          </Button>

          {/* Client ID Setup */}
          <Collapsible open={showClientIdSetup || !hasClientId} onOpenChange={setShowClientIdSetup}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Settings2 className="h-3 w-3" />
                  {hasClientId ? "Update Client ID" : "Configure Google OAuth"}
                </span>
                {showClientIdSetup ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3 pt-3">
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <div className="flex gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-700">
                    <p className="font-medium mb-1">One-time setup required:</p>
                    <ol className="list-decimal list-inside space-y-1 text-amber-600">
                      <li>Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="underline">Google Cloud Console</a></li>
                      <li>Create a new OAuth 2.0 Client ID (Web application)</li>
                      <li>Add your app URL to "Authorized JavaScript origins"</li>
                      <li>Copy the Client ID and paste below</li>
                    </ol>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="client-id" className="text-sm">OAuth Client ID</Label>
                <Input
                  id="client-id"
                  placeholder="xxxxxxxxxx.apps.googleusercontent.com"
                  value={clientIdInput}
                  onChange={(e) => setClientIdInput(e.target.value)}
                />
              </div>
              
              <Button onClick={handleSaveClientId} size="sm" className="w-full">
                Save Client ID
              </Button>
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}
    </div>
  );
};
