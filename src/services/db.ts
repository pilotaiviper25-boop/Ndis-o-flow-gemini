/**
 * Mock Database Service
 * Replaces Firebase logic to allow app to run without connection.
 * Returns empty arrays/nulls or local state as a stopgap.
 */

export const getCurrentTenantId = () => {
  return 'default-tenant';
};

export const dbService = {
  getTenantCollectionRef: (collectionName: string) => {
    console.log(`Mock: Getting collection reference for ${collectionName}`);
    return {};
  },

  subscribeToCollection: (collectionName: string, callback: (data: any[]) => void) => {
    console.log(`Mock: Subscribing to collection ${collectionName}`);
    callback([]);
    return () => {};
  },

  getAll: async (collectionName: string) => {
    console.log(`Mock: Getting all from ${collectionName}`);
    return [];
  },

  add: async (collectionName: string, data: any) => {
    console.log(`Mock: Adding to ${collectionName}`, data);
    return 'mock-id';
  },

  update: async (collectionName: string, id: string, data: any) => {
    console.log(`Mock: Updating ${collectionName}/${id}`, data);
  },

  get: async (collectionName: string, id: string) => {
    console.log(`Mock: Getting ${collectionName}/${id}`);
    return null;
  },

  getGlobal: async (collectionName: string, id: string) => {
    console.log(`Mock: Getting global ${collectionName}/${id}`);
    return null;
  },

  subscribeGlobalDoc: (collectionName: string, id: string, callback: (data: any | null) => void) => {
    console.log(`Mock: Subscribing to global ${collectionName}/${id}`);
    callback(null);
    return () => {};
  },

  setGlobal: async (collectionName: string, id: string, data: any) => {
    console.log(`Mock: Setting global ${collectionName}/${id}`, data);
  },

  remove: async (collectionName: string, id: string) => {
    console.log(`Mock: Deleting ${collectionName}/${id}`);
  }
};
