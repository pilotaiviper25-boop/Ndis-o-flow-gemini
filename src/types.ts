export interface SubscriptionType {
  id: string;
  name: string;
  stripePlanId: string;
  price: number;
  maxParticipants: number;
  createdAt: Date;
  features?: string;
}

export interface Provider {
  id: string;
  name: string;
  billingEmail: string;
  subscriptionTypeId: string;
  subscriptionType?: SubscriptionType;
  createdAt: Date;
  contactPerson?: string;
  abn?: string;
}

export interface User {
  id: string;
  displayName: string;
  email: string;
  role: string;
  createdAt: Date;
  photoUrl?: string;
  ndisNumber?: string;
  providerId?: string;
  provider?: Provider;
}

export interface Participant {
  id: string;
  firstName: string;
  lastName: string;
  ndisNumber: string;
  providerId: string;
  provider?: Provider;
  createdAt: Date;
  dateOfBirth?: Date;
  contactEmail?: string;
  contactPhone?: string;
  fundingAllocation?: number;
}

export interface Document {
  id: string;
  filename: string;
  fileUrl: string;
  documentType: string;
  participantId: string;
  participant?: Participant;
  providerId: string;
  provider?: Provider;
  uploadedByUserId: string;
  uploadedByUser?: User;
  createdAt: Date;
  description?: string;
  version?: string;
}

export interface Note {
  id: string;
  content: string;
  noteType: string;
  participantId: string;
  participant?: Participant;
  providerId: string;
  provider?: Provider;
  authorUserId: string;
  authorUser?: User;
  createdAt: Date;
  status: string;
  aiAssisted?: boolean;
  approvedByUserId?: string;
  approvedByUser?: User;
  approvedAt?: Date;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  userId: string;
  user?: User;
  providerId: string;
  provider?: Provider;
  timestamp: Date;
  details?: string;
}
