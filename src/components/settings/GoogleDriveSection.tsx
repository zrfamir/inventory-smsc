import { useState, useEffect } from "react";
import { HardDrive, Info, ChevronDown, ChevronUp, Save, FolderOpen, LogOut, CheckCircle, Loader2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import * as gd from "@/services/googleDrive";

const LAST_BACKUP_KEY = 'google_drive_last_backup';

const PREVIEW_URL = 'https://id-preview--50d3402b-4760-4631-a827-c30e5436ca45.lovable.app';

export function GoogleDriveSection() {
  const { toast } = useToast();
  const platform = gd.getPlatform();
  const [clientId, setClientIdState] = useState(gd.getClientId());
  const [clientIdInput, setClientIdInput] = useState(gd.getClientId());
  const [signedIn, setSignedIn] = useState(gd.isSignedIn());
  const [userEmail, setUserEmail] = useState<string | null>(gd.getUserEmail());
  const [lastBackup, setLastBackup] = useState<string | null>(localStorage.getItem(LAST_BACKUP_KEY));
  const [guideOpen, setGuideOpen] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showLoadConfirm, setShowLoadConfirm] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    setSignedIn(gd.isSignedIn());
    setUserEmail(gd.getUserEmail());
  }, []);

  const handleSaveClientId = () => {
    gd.setClientId(clientIdInput);
    setClientIdState(clientIdInput.trim());
    toast({ title: "Client ID saved", description: "You can now sign in with Google." });
  };

  const handleSignIn = async () => {
    setIsSigning(true);
    try {
      const email = await gd.signIn();
      setSignedIn(true);
      setUserEmail(email);
      toast({ title: "Signed in", description: `Connected as ${email}` });
    } catch (err) {
      toast({
        title: "Sign-in failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsSigning(false);
    }
  };

  const handleSignOut = () => {
    gd.signOut();
    setSignedIn(false);
    setUserEmail(null);
    toast({ title: "Signed out", description: "Disconnected from Google Drive." });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const data = gd.gatherAllData();
      await gd.saveToGoogleDrive(data);
      const now = new Date().toLocaleString();
      localStorage.setItem(LAST_BACKUP_KEY, now);
      setLastBackup(now);
      toast({ title: "Saved to Drive ✓", description: "inventory-backup.json updated in your Google Drive." });
    } catch (err) {
      toast({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoad = async () => {
    setShowLoadConfirm(false);
    setIsLoading(true);
    try {
      const backup = await gd.loadFromGoogleDrive();
      gd.restoreAllData(backup as Record<string, unknown>);
      toast({
        title: "Data restored ✓",
        description: "All data has been loaded from Google Drive. Reload the page to see changes.",
      });
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      toast({
        title: "Load failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const currentUrl = window.location.origin;

  // Platform-specific setup instructions
  const renderSetupGuide = () => {
    if (platform === 'electron') {
      return (
        <ol className="text-sm text-muted-foreground space-y-2 mt-3 list-none">
          <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">1.</span><span>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" className="text-primary underline">console.cloud.google.com</a></span></li>
          <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">2.</span><span>Create a project → enable <strong>Google Drive API</strong></span></li>
          <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">3.</span><span>Go to <strong>APIs &amp; Services → Credentials → Create OAuth 2.0 Client ID</strong> (Desktop application)</span></li>
          <li className="flex gap-2 flex-col">
            <div className="flex gap-2">
              <span className="font-semibold text-foreground shrink-0">4.</span>
              <span>Add this as an <strong>Authorized Redirect URI</strong>:</span>
            </div>
            <div className="ml-5 space-y-1">
              <div className="flex items-center gap-2 bg-muted rounded px-3 py-1.5 font-mono text-xs text-foreground">
                <span className="flex-1 truncate">http://localhost</span>
                <button onClick={() => handleCopyUrl('http://localhost')} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors">
                  {copiedUrl ? <CheckCircle className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>
            </div>
          </li>
          <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">5.</span><span>Copy the <strong>Client ID</strong> and paste it below</span></li>
        </ol>
      );
    }

    if (platform === 'capacitor') {
      return (
        <ol className="text-sm text-muted-foreground space-y-2 mt-3 list-none">
          <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">1.</span><span>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" className="text-primary underline">console.cloud.google.com</a></span></li>
          <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">2.</span><span>Create a project → enable <strong>Google Drive API</strong></span></li>
          <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">3.</span><span>Go to <strong>APIs &amp; Services → Credentials → Create OAuth 2.0 Client ID</strong> (Web Application)</span></li>
          <li className="flex gap-2 flex-col">
            <div className="flex gap-2">
              <span className="font-semibold text-foreground shrink-0">4.</span>
              <span>Add this as an <strong>Authorized Redirect URI</strong>:</span>
            </div>
            <div className="ml-5 space-y-1">
              <div className="flex items-center gap-2 bg-muted rounded px-3 py-1.5 font-mono text-xs text-foreground">
                <span className="flex-1 truncate">com.inventorysmsc.app://oauth-callback</span>
                <button onClick={() => handleCopyUrl('com.inventorysmsc.app://oauth-callback')} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors">
                  {copiedUrl ? <CheckCircle className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>
            </div>
          </li>
          <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">5.</span><span>Copy the <strong>Client ID</strong> and paste it below</span></li>
        </ol>
      );
    }

    // Web (default)
    return (
      <ol className="text-sm text-muted-foreground space-y-2 mt-3 list-none">
        <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">1.</span><span>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" className="text-primary underline">console.cloud.google.com</a></span></li>
        <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">2.</span><span>Create a project → enable <strong>Google Drive API</strong></span></li>
        <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">3.</span><span>Go to <strong>APIs &amp; Services → Credentials → Create OAuth 2.0 Client ID</strong> (Web Application)</span></li>
        <li className="flex gap-2 flex-col">
          <div className="flex gap-2">
            <span className="font-semibold text-foreground shrink-0">4.</span>
            <span>Add these as <strong>Authorized JavaScript Origins</strong>:</span>
          </div>
          <div className="ml-5 space-y-1">
            {[PREVIEW_URL, currentUrl !== PREVIEW_URL ? currentUrl : null].filter(Boolean).map((url) => (
              <div key={url} className="flex items-center gap-2 bg-muted rounded px-3 py-1.5 font-mono text-xs text-foreground">
                <span className="flex-1 truncate">{url}</span>
                <button onClick={() => handleCopyUrl(url!)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors">
                  {copiedUrl ? <CheckCircle className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>
            ))}
          </div>
        </li>
        <li className="flex gap-2"><span className="font-semibold text-foreground shrink-0">5.</span><span>Copy the <strong>Client ID</strong> and paste it below</span></li>
      </ol>
    );
  };

  const platformLabel = platform === 'electron' ? 'Desktop' : platform === 'capacitor' ? 'Mobile' : 'Web';

  return (
    <div className="space-y-4">
      {/* Platform badge */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="rounded bg-muted px-2 py-0.5 font-medium">{platformLabel}</span>
        <span>Google Drive Backup</span>
      </div>

      {/* Setup Guide */}
      <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
        <button
          onClick={() => setGuideOpen(!guideOpen)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-2 text-muted-foreground">
            <Info className="h-4 w-4" />
            <span>Setup Guide — How to get your Google Client ID</span>
          </div>
          {guideOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>

        {guideOpen && (
          <div className="px-4 pb-4 space-y-3 border-t border-border">
            {renderSetupGuide()}
          </div>
        )}
      </div>

      {/* Client ID Input */}
      {!signedIn && (
        <div className="space-y-2">
          <Label className="text-sm">Google Client ID</Label>
          <div className="flex gap-2">
            <Input
              value={clientIdInput}
              onChange={(e) => setClientIdInput(e.target.value)}
              placeholder="paste-your-client-id.apps.googleusercontent.com"
              className="font-mono text-xs"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveClientId}
              disabled={!clientIdInput.trim() || clientIdInput.trim() === clientId}
            >
              Save
            </Button>
          </div>
        </div>
      )}

      {/* Sign In / Status */}
      {!signedIn ? (
        <Button
          onClick={handleSignIn}
          disabled={!clientId || isSigning}
          className="w-full"
        >
          {isSigning ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</>
          ) : (
            <><HardDrive className="h-4 w-4" /> Sign in with Google</>
          )}
        </Button>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
            <CheckCircle className="h-4 w-4 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{userEmail}</p>
              {lastBackup && (
                <p className="text-xs truncate">Last backup: {lastBackup}</p>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={isSaving || isLoading}
              className="flex-1"
            >
              {isSaving ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
              ) : (
                <><Save className="h-4 w-4" /> Save to Drive</>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowLoadConfirm(true)}
              disabled={isSaving || isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Loading…</>
              ) : (
                <><FolderOpen className="h-4 w-4" /> Load from Drive</>
              )}
            </Button>
          </div>

          <Button variant="ghost" size="sm" onClick={handleSignOut} className="w-full text-muted-foreground">
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      )}

      {/* Confirm Load Dialog */}
      <Dialog open={showLoadConfirm} onOpenChange={setShowLoadConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Load from Google Drive?</DialogTitle>
            <DialogDescription>
              This will <strong>overwrite all current inventory data</strong> with the backup stored in your Google Drive. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLoadConfirm(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleLoad}>Yes, load backup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
