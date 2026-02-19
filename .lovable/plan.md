
# Google Drive Integration — Export / Import All Data

## Your App URLs (Add These to Google Cloud Console)

When setting up the Google OAuth Client ID, the user must add these URLs as **Authorized JavaScript Origins** in the Google Cloud Console:

- **Preview URL**: `https://id-preview--50d3402b-4760-4631-a827-c30e5436ca45.lovable.app`
- **Published URL**: Add your custom domain here once you publish the app

These will be clearly displayed inside the app's settings UI so the user never has to come back here to find them.

---

## What Will Be Built

A clean "Backup & Restore" section in Settings with Google Drive integration — just two buttons after a one-time sign-in: **Save to Drive** and **Load from Drive**.

---

## One-Time Setup Flow (What the User Does)

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project → Enable **Google Drive API**
3. Go to **APIs & Services → Credentials → Create OAuth 2.0 Client ID** (Web Application)
4. Add the app URL above as an **Authorized JavaScript Origin**
5. Copy the Client ID and paste it into the Settings field in the app
6. Click **Sign in with Google** — done

The setup guide with these exact steps (including the URL to add) will be shown **inside the app** in a collapsible info panel.

---

## UI Design

The Settings page will have a new **Backup & Restore** accordion above Data Management:

```text
┌── Backup & Restore ──────────────────────────────────┐
│  Google Drive                                        │
│                                                      │
│  ℹ️ Setup Guide (tap to expand)                      │
│    Step 1: Go to Google Cloud Console                │
│    Step 2: Enable Drive API                          │
│    Step 3: Create OAuth 2.0 Client ID                │
│    Step 4: Add this URL as Authorized Origin:        │
│    https://id-preview--50d3402b...lovable.app        │
│    Step 5: Paste your Client ID below                │
│                                                      │
│  Google Client ID:                                   │
│  [________________________________] [Save]           │
│                                                      │
│  [Sign in with Google]                               │
│                                                      │
│  --- After sign-in: ---                              │
│  ✅ Connected as user@gmail.com                      │
│  Last backup: Feb 19, 2026, 3:42 PM                 │
│                                                      │
│  [💾 Save to Drive]   [📂 Load from Drive]          │
│                            [Sign Out]                │
└──────────────────────────────────────────────────────┘
```

---

## Data Backed Up

All data currently stored in localStorage:
- `inventory_items` — all inventory items
- `inventory_categories` — categories
- `inventory_brands` — brands
- `inventory_logs` — activity logs
- `inventory_id_counter` — ID counter (prevents ID collisions on restore)
- `inventory_locations` — locations

Saved as a single file called `inventory-backup.json` in the user's Google Drive (only visible to this app — uses minimal `drive.file` scope).

---

## Technical Details

### New Files
1. **`src/services/googleDriveService.ts`**
   - `setClientId(id)` / `getClientId()` — persists client ID in localStorage
   - `signIn()` — opens Google Identity Services popup (no redirect, works in iframes)
   - `signOut()` — revokes token
   - `gatherAllData()` — reads all localStorage keys into a single backup object
   - `restoreAllData(backup)` — writes backup object back to localStorage
   - `saveToGoogleDrive(data)` — uploads/overwrites `inventory-backup.json` via Drive REST API
   - `loadFromGoogleDrive()` — fetches and downloads the backup file from Drive

2. **`src/components/settings/GoogleDriveSection.tsx`**
   - Collapsible setup guide showing the app URL to add as authorized origin
   - Client ID input field (hidden once configured)
   - Sign in / Sign out button
   - Save to Drive + Load from Drive buttons with loading spinners
   - Last backup timestamp
   - Confirmation dialog before Load (warns it will overwrite current data)

### Modified Files
3. **`src/pages/Settings.tsx`**
   - Add `HardDrive` icon import from lucide-react
   - Add `GoogleDriveSection` import
   - Add new **Backup & Restore** accordion item (with `HardDrive` icon) above Data Management
   - Update `defaultValue` to include `"backup"` so it opens by default

### Authentication Approach
- Uses **Google Identity Services (GSI)** token model — popup-based, works inside iframes/webviews
- Scope: `https://www.googleapis.com/auth/drive.file` (only accesses files this app creates — minimal permission)
- Token stored in memory only (not persisted), so user signs in once per session
- GSI script loaded dynamically via `<script>` tag injection

### Drive API Calls (No SDK needed — pure REST)
- **Save**: Search for existing `inventory-backup.json` → if found, update it; if not, create it. Uses multipart upload.
- **Load**: Search for `inventory-backup.json` → download content as JSON.

---

## What This Does NOT Include
- No auto-sync or scheduled backups
- No real-time sync between devices
- No Google Sheets
- No Dropbox (can be added later if needed)
