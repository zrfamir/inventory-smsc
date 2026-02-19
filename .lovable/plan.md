
# Remove Backup & Restore and Google Integration

## What Will Be Removed

All files and references related to:
- Backup & Restore (the entire accordion section in Settings)
- Google Drive integration
- Google Sheets sync
- Google OAuth authentication

## Files to Delete

These files are no longer needed and will be deleted:
- `src/components/settings/CloudSyncSection.tsx`
- `src/components/settings/GoogleDriveBackup.tsx`
- `src/components/settings/GoogleOAuthButton.tsx`
- `src/components/settings/GoogleSheetsSync.tsx`
- `src/services/googleDriveService.ts`
- `src/services/googleOAuthService.ts`
- `src/services/googleSheetsService.ts`
- `public/oauth-callback.html`

## Files to Modify

### `src/pages/Settings.tsx`
- Remove the `Backup & Restore` accordion section entirely (the one containing `CloudSyncSection`)
- Remove the `GoogleSheetsSync` component from the Advanced accordion section
- Remove all imports for deleted components (`CloudSyncSection`, `GoogleSheetsSync`)
- Remove unused icons (`HardDrive`, `FileSpreadsheet`) from the imports
- Update the `defaultValue` on the accordion (currently opens `"backup"` by default — change to open `"data"` instead)
- Update the Advanced section description from "ID prefixes, Google Sheets sync & system config" to "ID prefixes & system config"

## Result

The Settings page will be left with just two accordions:
1. **Data Management** — Import, export & manage inventory data
2. **Advanced** — ID prefixes & system config (CategoryPrefixSettings only)

The page will be cleaner and free of all Google/cloud dependencies.
