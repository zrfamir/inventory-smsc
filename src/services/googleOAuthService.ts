// Google OAuth Service using manual popup flow
// Works in iframe/preview environments where GIS fails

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

const SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
].join(' ');

class GoogleOAuthService {
  private settings: GoogleOAuthSettings;
  private subscribers: Array<(settings: GoogleOAuthSettings) => void> = [];
  private clientId: string = '';

  constructor() {
    this.settings = this.loadSettings();
    this.loadClientId();
    // Listen for OAuth callback messages from popup
    window.addEventListener('message', this.handleOAuthMessage.bind(this));
  }

  private loadSettings(): GoogleOAuthSettings {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading OAuth settings:', error);
    }
    return { accessToken: null, tokenExpiry: null, userEmail: null, userName: null };
  }

  private saveSettings(): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    this.notifySubscribers();
  }

  private loadClientId(): void {
    const storedClientId = localStorage.getItem('google_oauth_client_id');
    if (storedClientId) this.clientId = storedClientId;
  }

  getSettings(): GoogleOAuthSettings { return { ...this.settings }; }
  getClientId(): string { return this.clientId; }

  setClientId(clientId: string): void {
    this.clientId = clientId;
    localStorage.setItem('google_oauth_client_id', clientId);
  }

  hasClientId(): boolean { return !!this.clientId; }

  isAuthenticated(): boolean {
    if (!this.settings.accessToken || !this.settings.tokenExpiry) return false;
    return new Date(this.settings.tokenExpiry) > new Date();
  }

  getAccessToken(): string | null {
    return this.isAuthenticated() ? this.settings.accessToken : null;
  }

  getUserInfo(): { email: string | null; name: string | null } {
    return { email: this.settings.userEmail, name: this.settings.userName };
  }

  // OAuth via popup window - works in iframes
  private pendingResolve: ((result: OAuthResult) => void) | null = null;

  async requestAccessToken(): Promise<OAuthResult> {
    if (!this.clientId) {
      return { success: false, error: 'Please configure your Google Client ID first' };
    }

    // Generate a random state for CSRF protection
    const state = Math.random().toString(36).substring(2);
    sessionStorage.setItem('oauth_state', state);

    // Build the OAuth URL manually
    const redirectUri = window.location.origin + '/oauth-callback.html';
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', this.clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'token');
    authUrl.searchParams.set('scope', SCOPES);
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('prompt', 'consent');

    // Open popup
    const popup = window.open(
      authUrl.toString(),
      'google-oauth',
      'width=500,height=600,menubar=no,toolbar=no,location=no'
    );

    if (!popup) {
      return { success: false, error: 'Popup blocked. Please allow popups for this site.' };
    }

    return new Promise((resolve) => {
      this.pendingResolve = resolve;

      // Timeout after 2 minutes
      const timeout = setTimeout(() => {
        this.pendingResolve = null;
        resolve({ success: false, error: 'Sign-in timed out. Please try again.' });
      }, 120000);

      // Store timeout to clear it on success
      (this as any)._authTimeout = timeout;
    });
  }

  private handleOAuthMessage(event: MessageEvent): void {
    if (event.data?.type !== 'google-oauth-callback') return;

    const { accessToken, expiresIn, error, state } = event.data;

    // Verify state
    const expectedState = sessionStorage.getItem('oauth_state');
    if (state && expectedState && state !== expectedState) {
      this.pendingResolve?.({ success: false, error: 'State mismatch - possible CSRF attack' });
      this.pendingResolve = null;
      return;
    }
    sessionStorage.removeItem('oauth_state');

    if ((this as any)._authTimeout) {
      clearTimeout((this as any)._authTimeout);
    }

    if (error) {
      this.pendingResolve?.({ success: false, error });
      this.pendingResolve = null;
      return;
    }

    if (accessToken) {
      this.settings.accessToken = accessToken;
      this.settings.tokenExpiry = new Date(Date.now() + (expiresIn || 3600) * 1000).toISOString();
      this.saveSettings();
      this.fetchUserInfo();
      this.pendingResolve?.({ success: true, accessToken });
      this.pendingResolve = null;
    }
  }

  private async fetchUserInfo(): Promise<void> {
    if (!this.settings.accessToken) return;
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { 'Authorization': `Bearer ${this.settings.accessToken}` },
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

  setAccessToken(token: string, expiresIn: number = 3600): void {
    this.settings.accessToken = token;
    this.settings.tokenExpiry = new Date(Date.now() + expiresIn * 1000).toISOString();
    this.saveSettings();
    this.fetchUserInfo();
  }

  async logout(): Promise<void> {
    if (this.settings.accessToken) {
      try {
        await fetch(`https://accounts.google.com/o/oauth2/revoke?token=${this.settings.accessToken}`);
      } catch { /* ignore */ }
    }
    this.settings = { accessToken: null, tokenExpiry: null, userEmail: null, userName: null };
    this.saveSettings();
  }

  subscribe(callback: (settings: GoogleOAuthSettings) => void): () => void {
    this.subscribers.push(callback);
    callback(this.settings);
    return () => { this.subscribers = this.subscribers.filter(sub => sub !== callback); };
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback({ ...this.settings }));
  }
}

export const googleOAuthService = new GoogleOAuthService();
