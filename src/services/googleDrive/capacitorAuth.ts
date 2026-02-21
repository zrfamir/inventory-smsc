import { Browser } from '@capacitor/browser';
import { App } from '@capacitor/app';

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const REDIRECT_URI = 'com.inventorysmsc.app://oauth-callback';

/**
 * Capacitor OAuth: opens Google consent in an in-app browser,
 * listens for the deep link callback, and exchanges the auth code for an access token.
 */
export async function signIn(clientId: string): Promise<string> {
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', DRIVE_SCOPE);
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');

  return new Promise<string>((resolve, reject) => {
    let resolved = false;

    const listener = App.addListener('appUrlOpen', async ({ url }) => {
      if (resolved) return;

      try {
        const parsed = new URL(url);
        const code = parsed.searchParams.get('code');
        const error = parsed.searchParams.get('error');

        if (error) {
          resolved = true;
          listener.then(h => h.remove());
          reject(new Error(`OAuth error: ${error}`));
          return;
        }

        if (!code) return; // Not our redirect

        resolved = true;
        listener.then(h => h.remove());
        await Browser.close();

        // Exchange code for token
        const params = new URLSearchParams({
          code,
          client_id: clientId,
          redirect_uri: REDIRECT_URI,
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
        resolve(data.access_token);
      } catch (err) {
        reject(err);
      }
    });

    Browser.open({ url: authUrl.toString() }).catch(reject);
  });
}

export function signOut(_token: string): void {
  // For Capacitor, we just discard the token.
}
