import { fetchUserEmail, findExistingFile, uploadFile, downloadFile } from './driveApi';
import * as webAuth from './webAuth';

const CLIENT_ID_KEY = 'google_drive_client_id';

const BACKUP_KEYS = [
  'inventory_items',
  'inventory_categories',
  'inventory_brands',
  'inventory_logs',
  'inventory_id_counter',
  'inventory_locations',
];

let accessToken: string | null = null;
let tokenExpiry: number | null = null;
let userEmail: string | null = null;

// --- Platform detection ---

function isElectron(): boolean {
  return typeof window !== 'undefined' &&
    !!(window as any).process?.versions?.electron;
}

function isCapacitor(): boolean {
  return typeof window !== 'undefined' &&
    !!(window as any).Capacitor?.isNativePlatform?.();
}

export type Platform = 'web' | 'electron' | 'capacitor';

export function getPlatform(): Platform {
  if (isElectron()) return 'electron';
  if (isCapacitor()) return 'capacitor';
  return 'web';
}

// --- Client ID ---

export function setClientId(id: string): void {
  localStorage.setItem(CLIENT_ID_KEY, id.trim());
}

export function getClientId(): string {
  return localStorage.getItem(CLIENT_ID_KEY) || '';
}

// --- Auth state ---

export function isSignedIn(): boolean {
  return !!accessToken && !!tokenExpiry && Date.now() < tokenExpiry;
}

export function getUserEmail(): string | null {
  return userEmail;
}

// --- Sign in (platform-specific) ---

export async function signIn(): Promise<string> {
  const clientId = getClientId();
  if (!clientId) throw new Error('No Client ID configured. Please enter your Google Client ID first.');

  const platform = getPlatform();
  let token: string;

  if (platform === 'electron') {
    const electronAuth = await import('./electronAuth');
    token = await electronAuth.signIn(clientId);
  } else if (platform === 'capacitor') {
    const capacitorAuth = await import('./capacitorAuth');
    token = await capacitorAuth.signIn(clientId);
  } else {
    token = await webAuth.signIn(clientId);
  }

  accessToken = token;
  tokenExpiry = Date.now() + 3500 * 1000; // ~1 hour

  userEmail = await fetchUserEmail(token);
  return userEmail || 'unknown@gmail.com';
}

// --- Sign out ---

export function signOut(): void {
  const platform = getPlatform();
  if (accessToken) {
    if (platform === 'web') {
      webAuth.signOut(accessToken);
    }
    // Electron and Capacitor just discard the token
  }
  accessToken = null;
  tokenExpiry = null;
  userEmail = null;
}

// --- Data helpers ---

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

// --- Drive operations ---

export async function saveToGoogleDrive(data: Record<string, unknown>): Promise<void> {
  if (!accessToken) throw new Error('Not signed in');
  const existingId = await findExistingFile(accessToken);
  await uploadFile(accessToken, data, existingId);
}

export async function loadFromGoogleDrive(): Promise<Record<string, unknown>> {
  if (!accessToken) throw new Error('Not signed in');
  const fileId = await findExistingFile(accessToken);
  if (!fileId) throw new Error('No backup file found in Google Drive. Save a backup first.');
  return downloadFile(accessToken, fileId);
}
