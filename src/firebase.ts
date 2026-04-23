/**
 * Mock Firebase Module
 * This file replaces the real Firebase SDK exports to avoid breaking imports 
 * while Firebase is disabled.
 */

export const auth: any = {
  currentUser: {
    uid: 'mock-user-123',
    displayName: 'Mock Provider',
    email: 'admin@example.com'
  },
  signOut: async () => console.log('Mock Sign Out'),
  onAuthStateChanged: (callback: any) => {
    callback({
      uid: 'mock-user-123',
      displayName: 'Mock Provider',
      email: 'admin@example.com'
    });
    return () => {};
  }
};

export const db: any = {};
export const storage: any = {};
export const messaging: any = null;
export const analytics: any = null;
export const app: any = {};

export default {};
