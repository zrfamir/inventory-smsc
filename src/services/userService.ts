const USER_KEY = 'inventory_current_user';

export interface CurrentUser {
  name: string;
  lastActive: string;
}

class UserService {
  getCurrentUser(): CurrentUser | null {
    try {
      const userData = localStorage.getItem(USER_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  setCurrentUser(name: string): void {
    try {
      const userData: CurrentUser = {
        name: name.trim(),
        lastActive: new Date().toISOString()
      };
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    } catch (error) {
      console.error('Error setting current user:', error);
    }
  }

  clearCurrentUser(): void {
    try {
      localStorage.removeItem(USER_KEY);
    } catch (error) {
      console.error('Error clearing current user:', error);
    }
  }

  updateLastActive(): void {
    const currentUser = this.getCurrentUser();
    if (currentUser) {
      this.setCurrentUser(currentUser.name);
    }
  }

  isUserSet(): boolean {
    return this.getCurrentUser() !== null;
  }

  getCurrentUserName(): string {
    const user = this.getCurrentUser();
    return user?.name || 'Unknown User';
  }
}

export const userService = new UserService();