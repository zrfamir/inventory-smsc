const CLIENT_ID_KEY = 'google_drive_client_id';
const BACKUP_FILE_NAME = 'inventory-backup.json';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

const BACKUP_KEYS = [
  'inventory_items',
  'inventory_categories',
  'inventory_brands',
  'inventory_logs',
  'inventory_id_counter',
  'inventory_locations',
];

interface TokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
  error?: string;
}

let accessToken: string | null = null;
let tokenExpiry: number | null = null;
let userEmail: string | null = null;

declare global {
  interface Window {
    google: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: TokenResponse) => void;
          }) => { requestToken: () => void };
          revoke: (token: string, callback: () => void) => void;
        };
      };
    };
  }
}

function loadGsiScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById('gsi-script')) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.id = 'gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
    document.head.appendChild(script);
  });
}

export function setClientId(id: string): void {
  localStorage.setItem(CLIENT_ID_KEY, id.trim());
}

export function getClientId(): string {
  return localStorage.getItem(CLIENT_ID_KEY) || '';
}

export function isSignedIn(): boolean {
  return !!accessToken && !!tokenExpiry && Date.now() < tokenExpiry;
}

export function getUserEmail(): string | null {
  return userEmail;
}

export async function signIn(): Promise<string> {
  const clientId = getClientId();
  if (!clientId) throw new Error('No Client ID configured. Please enter your Google Client ID first.');

  await loadGsiScript();

  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: DRIVE_SCOPE,
      callback: async (response: TokenResponse) => {
        if (response.error) {
          reject(new Error(response.error));
          return;
        }
        accessToken = response.access_token;
        tokenExpiry = Date.now() + response.expires_in * 1000;

        // Fetch user email
        try {
          const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          const profile = await profileRes.json();
          userEmail = profile.email || null;
        } catch {
          userEmail = null;
        }

        resolve(userEmail || 'unknown@gmail.com');
      },
    });
    client.requestToken();
  });
}

export function signOut(): void {
  if (accessToken) {
    window.google?.accounts?.oauth2?.revoke(accessToken, () => {});
  }
  accessToken = null;
  tokenExpiry = null;
  userEmail = null;
}

export function gatherAllData(): Record<string, unknown> {
  const backup: Record<string, unknown> = {
    _version: 1,
    _exportedAt: new Date().toISOString(),
  };
  for (const key of BACKUP_KEYS) {
    const value = localStorage.getItem(key);
    if (value !== null) {
      try {
        backup[key] = JSON.parse(value);
      } catch {
        backup[key] = value;
      }
    }
  }
  return backup;
}

export function restoreAllData(backup: Record<string, unknown>): void {
  for (const key of BACKUP_KEYS) {
    if (key in backup) {
      const value = backup[key];
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    }
  }
}

async function findExistingFile(): Promise<string | null> {
  if (!accessToken) throw new Error('Not signed in');
  const query = encodeURIComponent(`name='${BACKUP_FILE_NAME}' and trashed=false`);
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) throw new Error(`Drive search failed: ${res.statusText}`);
  const data = await res.json();
  return data.files?.[0]?.id || null;
}

export async function saveToGoogleDrive(data: Record<string, unknown>): Promise<void> {
  if (!accessToken) throw new Error('Not signed in');

  const jsonBlob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const existingId = await findExistingFile();

  if (existingId) {
    // Update existing file (metadata + media)
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify({ name: BACKUP_FILE_NAME })], { type: 'application/json' }));
    form.append('file', jsonBlob);

    const res = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=multipart`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: form,
      }
    );
    if (!res.ok) throw new Error(`Drive update failed: ${res.statusText}`);
  } else {
    // Create new file
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify({ name: BACKUP_FILE_NAME })], { type: 'application/json' }));
    form.append('file', jsonBlob);

    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: form,
      }
    );
    if (!res.ok) throw new Error(`Drive upload failed: ${res.statusText}`);
  }
}

export async function loadFromGoogleDrive(): Promise<Record<string, unknown>> {
  if (!accessToken) throw new Error('Not signed in');

  const fileId = await findExistingFile();
  if (!fileId) throw new Error('No backup file found in Google Drive. Save a backup first.');

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) throw new Error(`Drive download failed: ${res.statusText}`);

  return res.json();
}
