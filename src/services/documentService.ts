import { v4 as uuidv4 } from 'uuid';
import { auth } from '../firebase';

export interface DocumentVersion {
  id: string;
  document_id: string;
  version_number: number;
  storage_path: string;
  created_at: string;
  uploader_name: string;
}

export interface Document {
  id: string;
  tenant_id: string;
  participant_id: string;
  title: string;
  current_version_id: string;
}

// Simulated document management service
export const documentService = {
  async uploadVersion(participantId: string, file: File, title: string): Promise<DocumentVersion> {
    // In a real app, this would upload to Cloud Storage and save to Cloud SQL
    console.log(`Uploading version for participant ${participantId}: ${file.name}`);
    return {
      id: uuidv4(),
      document_id: uuidv4(),
      version_number: Date.now(),
      storage_path: `gs://bucket/tenant_123/${participantId}/plans/${file.name}`,
      created_at: new Date().toISOString(),
      uploader_name: auth.currentUser?.displayName || 'Unknown'
    };
  },

  async getVersionHistory(documentId: string): Promise<DocumentVersion[]> {
    // Fetch history from Cloud SQL
    return [];
  },

  async revertToVersion(versionId: string): Promise<void> {
    // Update current_version_id in Cloud SQL
    console.log(`Reverting to version ${versionId}`);
  }
};
