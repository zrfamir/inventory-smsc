const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

/**
 * Electron OAuth: sends IPC to main process which opens a BrowserWindow
 * for Google consent, intercepts the loopback redirect, and returns the auth code.
 * The renderer then exchanges the code for an access token.
 */
export async function signIn(clientId: string): Promise<string> {
  // @ts-ignore -- ipcRenderer is available when nodeIntegration is enabled
  const { ipcRenderer } = window.require('electron');

  const authCode: string = await ipcRenderer.invoke('google-oauth-sign-in', {
    clientId,
    scope: DRIVE_SCOPE,
  });

  if (!authCode) throw new Error('OAuth sign-in was cancelled or failed.');

  // Exchange authorization code for access token
  // For native/desktop apps using loopback redirect, no client_secret is needed
  const params = new URLSearchParams({
    code: authCode,
    client_id: clientId,
    redirect_uri: 'http://localhost',
    grant_type: 'authorization_code',
  });

  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Token exchange failed: ${err.error_description || res.statusText}`);
  }

  const data = await res.json();
  return data.access_token;
}

export function signOut(_token: string): void {
  // For Electron, we just discard the token. No GSI revoke available.
}
