# Forge NDIS Platform - Schema

## Core Entities

### Document Versions
- `id`: UUID (Primary Key)
- `document_id`: UUID (Foreign Key to `documents`)
- `version_number`: Integer
- `storage_path`: String
- `created_at`: Timestamp
- `created_by`: UUID (Foreign Key to `users`)
- `is_current`: Boolean

### Documents
- `id`: UUID (Primary Key)
- `tenant_id`: UUID (Foreign Key to `tenants`)
- `participant_id`: UUID (Foreign Key to `participants`)
- `title`: String
- `current_version_id`: UUID (Foreign Key to `document_versions`)

## Requested App Data Model (GraphQL Schema Definition)

```graphql
type User @table {
  displayName: String!
  email: String!
  role: String!
  createdAt: Timestamp!
  photoUrl: String
  ndisNumber: String
  provider: Provider
}

type Provider @table {
  name: String!
  billingEmail: String!
  subscriptionType: SubscriptionType!
  createdAt: Timestamp!
  contactPerson: String
  abn: String
}

type Participant @table {
  firstName: String!
  lastName: String!
  ndisNumber: String!
  provider: Provider!
  createdAt: Timestamp!
  dateOfBirth: Date
  contactEmail: String
  contactPhone: String
  fundingAllocation: Float
}

type Document @table {
  filename: String!
  fileUrl: String!
  documentType: String!
  participant: Participant!
  provider: Provider!
  uploadedByUser: User!
  createdAt: Timestamp!
  description: String
  version: String
}

type Note @table {
  content: String!
  noteType: String!
  participant: Participant!
  provider: Provider!
  authorUser: User!
  createdAt: Timestamp!
  status: String!
  aiAssisted: Boolean
  approvedByUser: User
  approvedAt: Timestamp
}

type AuditLogEntry @table {
  action: String!
  entityType: String!
  entityId: UUID!
  user: User!
  provider: Provider!
  timestamp: Timestamp!
  details: String
}

type SubscriptionType @table {
  name: String!
  stripePlanId: String!
  price: Float!
  maxParticipants: Int!
  createdAt: Timestamp!
  features: String
}
```

