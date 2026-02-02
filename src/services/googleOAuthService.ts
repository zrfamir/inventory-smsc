// Google OAuth Service using Google Identity Services
// This provides one-click authentication for Google Drive and Sheets

interface GoogleOAuthSettings {
  accessToken: string | null;
  tokenExpiry: string | null;
  userEmail: string | null;
  userName: string | null;
}

interface OAuthResult {
  success: boolean;
  accessToken?: string;
  error?: string;
}

const SETTINGS_KEY = 'google_oauth_settings';
const GOOGLE_CLIENT_ID = ''; // Will be set by user or from env

// Scopes needed for both Drive and Sheets
const SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/spreadsheets'
].join(' ');

class GoogleOAuthService {
  private settings: GoogleOAuthSettings;
  private subscribers: Array<(settings: GoogleOAuthSettings) => void> = [];
  private clientId: string = '';
  private tokenClient: google.accounts.oauth2.TokenClient | null = null;
  private isGsiLoaded: boolean = false;

  constructor() {
    this.settings = this.loadSettings();
    this.loadClientId();
  }

  private loadSettings(): GoogleOAuthSettings {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading OAuth settings:', error);
    }
    return {
      accessToken: null,
      tokenExpiry: null,
      userEmail: null,
      userName: null,
    };
  }

  private saveSettings(): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    this.notifySubscribers();
  }

  private loadClientId(): void {
    // Try to load from localStorage first (user-configured)
    const storedClientId = localStorage.getItem('google_oauth_client_id');
    if (storedClientId) {
      this.clientId = storedClientId;
    }
  }

  getSettings(): GoogleOAuthSettings {
    return { ...this.settings };
  }

  getClientId(): string {
    return this.clientId;
  }

  setClientId(clientId: string): void {
    this.clientId = clientId;
    localStorage.setItem('google_oauth_client_id', clientId);
    this.tokenClient = null; // Reset token client to reinitialize with new ID
  }

  hasClientId(): boolean {
    return !!this.clientId;
  }

  isAuthenticated(): boolean {
    if (!this.settings.accessToken) return false;
    if (!this.settings.tokenExpiry) return false;
    return new Date(this.settings.tokenExpiry) > new Date();
  }

  getAccessToken(): string | null {
    if (!this.isAuthenticated()) return null;
    return this.settings.accessToken;
  }

  getUserInfo(): { email: string | null; name: string | null } {
    return {
      email: this.settings.userEmail,
      name: this.settings.userName,
    };
  }

  // Load Google Identity Services script
  async loadGsiScript(): Promise<boolean> {
    if (this.isGsiLoaded) return true;
    
    return new Promise((resolve) => {
      // Check if already loaded
      if (typeof google !== 'undefined' && google.accounts) {
        this.isGsiLoaded = true;
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        this.isGsiLoaded = true;
        resolve(true);
      };
      script.onerror = () => {
        console.error('Failed to load Google Identity Services');
        resolve(false);
      };
      document.head.appendChild(script);
    });
  }

  // Initialize token client
  private initTokenClient(): google.accounts.oauth2.TokenClient | null {
    if (!this.clientId) {
      console.error('No Google Client ID configured');
      return null;
    }

    if (typeof google === 'undefined' || !google.accounts) {
      console.error('Google Identity Services not loaded');
      return null;
    }

    return google.accounts.oauth2.initTokenClient({
      client_id: this.clientId,
      scope: SCOPES,
      callback: () => {}, // Will be overridden in requestAccessToken
    });
  }

  // Request access token via popup
  async requestAccessToken(): Promise<OAuthResult> {
    // Load GSI script if needed
    const loaded = await this.loadGsiScript();
    if (!loaded) {
      return { success: false, error: 'Failed to load Google authentication' };
    }

    if (!this.clientId) {
      return { success: false, error: 'Please configure your Google Client ID first' };
    }

    return new Promise((resolve) => {
      try {
        const tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: this.clientId,
          scope: SCOPES,
          callback: (response) => {
            if (response.error) {
              resolve({ success: false, error: response.error_description || response.error });
              return;
            }

            // Save the token
            this.settings.accessToken = response.access_token;
            // Token expires in expires_in seconds
            const expiresIn = response.expires_in || 3600;
            this.settings.tokenExpiry = new Date(Date.now() + expiresIn * 1000).toISOString();
            this.saveSettings();

            // Fetch user info
            this.fetchUserInfo();

            resolve({ success: true, accessToken: response.access_token });
          },
          error_callback: (error) => {
            resolve({ success: false, error: error.message || 'Authentication cancelled' });
          },
        });

        // Trigger the popup
        tokenClient.requestAccessToken({ prompt: 'consent' });
      } catch (error) {
        resolve({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Authentication failed' 
        });
      }
    });
  }

  // Fetch user info after authentication
  private async fetchUserInfo(): Promise<void> {
    if (!this.settings.accessToken) return;

    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          'Authorization': `Bearer ${this.settings.accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        this.settings.userEmail = data.email || null;
        this.settings.userName = data.name || null;
        this.saveSettings();
      }
    } catch (error) {
      console.error('Failed to fetch user info:', error);
    }
  }

  // Set token manually (for backward compatibility)
  setAccessToken(token: string, expiresIn: number = 3600): void {
    this.settings.accessToken = token;
    this.settings.tokenExpiry = new Date(Date.now() + expiresIn * 1000).toISOString();
    this.saveSettings();
    this.fetchUserInfo();
  }

  // Logout / disconnect
  async logout(): Promise<void> {
    // Revoke the token if possible
    if (this.settings.accessToken && typeof google !== 'undefined' && google.accounts) {
      google.accounts.oauth2.revoke(this.settings.accessToken, () => {
        console.log('Token revoked');
      });
    }

    this.settings = {
      accessToken: null,
      tokenExpiry: null,
      userEmail: null,
      userName: null,
    };
    this.saveSettings();
  }

  subscribe(callback: (settings: GoogleOAuthSettings) => void): () => void {
    this.subscribers.push(callback);
    callback(this.settings);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback({ ...this.settings }));
  }
}

export const googleOAuthService = new GoogleOAuthService();

// TypeScript declarations for Google Identity Services
declare global {
  interface Window {
    google?: typeof google;
  }
  
  namespace google.accounts.oauth2 {
    interface TokenClient {
      requestAccessToken(options?: { prompt?: string }): void;
    }
    
    interface TokenResponse {
      access_token: string;
      expires_in?: number;
      error?: string;
      error_description?: string;
    }
    
    interface TokenClientConfig {
      client_id: string;
      scope: string;
      callback: (response: TokenResponse) => void;
      error_callback?: (error: { message?: string }) => void;
    }
    
    function initTokenClient(config: TokenClientConfig): TokenClient;
    function revoke(token: string, callback: () => void): void;
  }
}
