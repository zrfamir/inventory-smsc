

# Simplified Cloud Backup

## The Problem
The current Cloud & Sync section is overly complex:
- Requires creating a Google OAuth Client ID in Google Cloud Console (technical setup)
- Two separate features (Drive backup + Sheets sync) with many controls
- Auto-backup intervals, auto-sync toggles, push/pull, link spreadsheet dialogs
- Users just want one thing: **save their data to the cloud and restore it when needed**

## The Solution
Redesign the section into a dead-simple "Cloud Backup" with just two actions and add a no-setup-required alternative.

### What the user will see

**Option A - Simple File Export (No setup needed)**
A "Download Backup" button that exports all data as a JSON file the user can save anywhere (Google Drive, Dropbox, iCloud, etc.). Plus a "Restore from File" button to import it back. This requires zero configuration.

**Option B - Google Drive (One-time setup)**
Keep Google Drive backup but strip it down to just:
- "Save to Google Drive" button
- "Load from Google Drive" button
- No auto-backup, no intervals, no Sheets sync on this screen

The UI would look like two simple cards:

```text
+---------------------------------------+
|  Cloud Backup                         |
+---------------------------------------+
|                                       |
|  [Download Backup File]  [Restore]    |
|                                       |
|  --- or connect Google Drive ---      |
|                                       |
|  [Sign in with Google]                |
|  (after sign-in:)                     |
|  [Save to Drive]  [Load from Drive]   |
|                                       |
+---------------------------------------+
```

### Google Sheets Sync
Move Google Sheets sync to the "Advanced" accordion section instead of removing it entirely. Power users can still access it, but it won't clutter the main backup flow.

## Technical Details

### Files to modify
1. **`src/components/settings/CloudSyncSection.tsx`** - Complete rewrite to the simplified layout:
   - Top section: local file backup/restore (using existing export service to create JSON, and file input to restore)
   - Bottom section: Google Drive with just Save/Load buttons
   - Remove auto-backup UI, interval settings, and Sheets sync from this component

2. **`src/pages/Settings.tsx`** - Rename accordion from "Cloud & Sync" to "Backup & Restore". Optionally add Sheets sync under "Advanced" section.

3. **`src/components/settings/GoogleSheetsSync.tsx`** - Keep as-is, just move it to the Advanced accordion section for power users.

### New local backup/restore logic
- "Download Backup" gathers all data (reuse the same gather logic from `googleDriveService.performBackup`) and triggers a browser file download
- "Restore from File" opens a file picker, reads the JSON, and restores data (reuse the restore logic pattern)
- No authentication or setup required

### Google Drive section
- Keep the existing OAuth flow and Drive backup/restore logic
- Just simplify the UI to two buttons after sign-in
- Remove auto-backup interval controls from the main view

