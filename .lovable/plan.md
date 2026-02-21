

# Multi-Platform Google Drive Integration

## The Challenge

The current Google Drive sign-in uses **Google Identity Services (GSI)** which only works on web origins (`https://`). It does not work in:
- **Electron** (loads from `file://` protocol in production)
- **Capacitor/Android** (loads from `capacitor://localhost` or `http://localhost`)

The solution is to abstract the authentication layer so each platform uses its own OAuth method, while sharing the same Drive API logic.

---

## Architecture

```text
                    GoogleDriveSection (UI)
                           |
                    googleDriveService.ts
                     /     |      \
               signIn()  save()  load()
                  |        |        |
          getPlatformAuth()  (shared Drive REST API)
           /      |       \
        Web     Electron   Capacitor
        (GSI)  (loopback)  (InAppBrowser)
```

The key idea: **only the sign-in method changes per platform**. All Drive API calls (upload, download, search) remain identical since they just use a bearer token with `fetch()`.

---

## Platform-Specific OAuth Strategies

### Web (current, no changes needed)
- Uses GSI popup via `accounts.google.com/gsi/client`
- Requires Authorized JavaScript Origin in Google Cloud Console

### Electron (Desktop)
- Opens a `BrowserWindow` pointing to Google's OAuth2 authorization URL
- Listens for the redirect back to `http://localhost:{random_port}` (loopback)
- Extracts the authorization code from the redirect URL
- Exchanges the code for an access token using a direct POST to Google's token endpoint
- No Authorized JavaScript Origin needed -- uses **redirect URI** `http://localhost` instead (Google allows loopback for native apps)

### Capacitor (Mobile/Android)
- Uses `@capacitor/browser` plugin to open Google's OAuth2 authorization URL in an in-app browser
- Registers a deep link (`com.inventorysmsc.app://oauth-callback`) to catch the redirect
- Extracts the authorization code from the deep link
- Exchanges the code for an access token
- Requires adding the deep link as a **redirect URI** in the Google Cloud Console OAuth client (use "Android" or "iOS" app type, or a second "Web" client with the custom scheme)

---

## Files to Create

### 1. `src/services/googleDrive/driveApi.ts`
Shared Drive REST API logic extracted from the current service:
- `findExistingFile(token)` -- search for backup file
- `uploadFile(token, data, existingId?)` -- create or update backup
- `downloadFile(token, fileId)` -- fetch backup content
- `fetchUserEmail(token)` -- get signed-in user's email

### 2. `src/services/googleDrive/webAuth.ts`
Current GSI-based authentication (extracted from existing code):
- `signIn(clientId)` -- returns access token via GSI popup
- `signOut(token)` -- revokes via GSI

### 3. `src/services/googleDrive/electronAuth.ts`
Electron-specific OAuth using IPC and BrowserWindow:
- Sends an IPC message to the main process asking it to open a Google OAuth window
- Main process opens a BrowserWindow with the OAuth URL, intercepts the redirect, extracts the auth code, and sends it back
- Renderer exchanges the code for a token (or main process does it)

### 4. `src/services/googleDrive/capacitorAuth.ts`
Capacitor-specific OAuth using the Browser plugin:
- Opens Google OAuth URL via `Browser.open()`
- Listens for the app URL scheme callback via `App.addListener('appUrlOpen')`
- Extracts auth code from the URL and exchanges it for a token

### 5. `src/services/googleDrive/index.ts`
Main entry point that replaces the current `googleDriveService.ts`:
- Detects platform (web / Electron / Capacitor) using existing helpers
- Routes `signIn()` to the correct auth module
- Exposes the same public API: `signIn`, `signOut`, `isSignedIn`, `getUserEmail`, `saveToGoogleDrive`, `loadFromGoogleDrive`, `gatherAllData`, `restoreAllData`, `setClientId`, `getClientId`

---

## Files to Modify

### `public/electron.cjs`
Add IPC handler for Google OAuth:
- `ipcMain.handle('google-oauth-sign-in', ...)` -- opens a BrowserWindow with the Google OAuth consent URL, watches for redirect to `http://localhost`, extracts the auth code, exchanges it for a token, returns it to the renderer

### `src/components/settings/GoogleDriveSection.tsx`
- Update import from `googleDriveService` to `googleDrive/index`
- Update the setup guide to show platform-specific instructions:
  - **Web**: show Authorized JavaScript Origins (current behavior)
  - **Electron**: show simplified instructions (no origin needed, just Client ID)
  - **Capacitor**: show instructions for adding the redirect URI / deep link
- Hide the "Authorized JavaScript Origins" section when running on Electron or Capacitor (since those platforms don't need it)

### `capacitor.config.ts`
- Add `App` plugin deep link configuration for the OAuth callback scheme (`com.inventorysmsc.app://oauth-callback`)

---

## Files to Delete

### `src/services/googleDriveService.ts`
Replaced by the new `src/services/googleDrive/` module folder.

---

## New Dependencies

- `@capacitor/browser` -- to open OAuth URL in Capacitor's in-app browser (only used on mobile)
- `@capacitor/app` -- to listen for deep link callbacks (may already be available)

These are Capacitor plugins and only activate on native builds; they are no-ops on web.

---

## Google Cloud Console Setup (What the User Needs)

The user will need **one OAuth 2.0 Client ID** configured with:

| Platform | Setting | Value |
|----------|---------|-------|
| Web | Authorized JavaScript Origin | `https://id-preview--50d3402b-4760-4631-a827-c30e5436ca45.lovable.app` |
| Electron | Authorized Redirect URI | `http://localhost` (Google allows this for native/desktop apps) |
| Capacitor | Authorized Redirect URI | `com.inventorysmsc.app://oauth-callback` |

All three can be added to the **same** OAuth Client ID in Google Cloud Console. The setup guide in the app will display the relevant URLs based on which platform the user is running on.

---

## What This Does NOT Change
- `gatherAllData()` and `restoreAllData()` remain identical
- The UI buttons (Save to Drive / Load from Drive) remain identical
- The Drive REST API calls remain identical
- Only the sign-in popup mechanism changes per platform

