# Forge NDIS Platform Architecture Blueprint

## 1. Module List
- **Coordination**: Participant Registry, Goal Tracking, Plan Management, Support Matching.
- **Operations**: Rostering, Worker Scheduling, Timesheets, Approvals, Agreements.
- **Finance**: Budget Management, Invoicing, Payroll, NDIS Billing, Reconciliation.
- **Compliance**: Compliance Monitoring, Incident Management, Health Tracking.
- **Communication & AI**: Messaging, AI Agent Orchestration, Voice-to-Note Processing.

## 2. Roles & Permissions Matrix
| Role | Coordination | Operations | Finance | Compliance | Admin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin** | Full | Full | Full | Full | Full |
| **Coordinator** | Full | Full | Read | Read | No |
| **Worker** | Read (Own) | Read (Own) | No | No | No |
| **Participant** | Read (Own) | No | No | No | No |
| **Auditor** | Read | Read | Read | Read | No |

## 3. Core Database Entities
- **Tenants**: Organization profile, subscription status, settings.
- **Users**: Auth reference, role, tenant association.
- **Participants**: NDIS details, goals, plan references.
- **Plans**: NDIS plan budget, dates, support categories.
- **Budgets**: Allocated funds, usage tracking.
- **Rosters**: Worker/Participant shifts, status.
- **Timesheets**: Hours worked, support item mapping.
- **ComplianceRecords**: Documents, expiry dates, incident reports.

## 4. Tenant Isolation Rules
- **Data Model**: Every document MUST contain a `tenantId` field.
- **Security Rules**: All database queries must include `tenant_id` filtering.
- **Querying**: All client-side queries MUST include `.where('tenantId', '==', userTenantId)`.

## 5. AI Feature List
- **Plan Interpreter**: Extracts support items and budget constraints from PDF plans.
- **Support Matcher**: Matches participant needs with worker skills/availability.
- **Progress Report Generator**: Summarizes support logs into NDIS-compliant reports.
- **Voice Memo Processor**: Transcribes and categorizes worker notes.

## 6. Storage Path Structure
`gs://{projectId}/tenants/{tenantId}/{entityType}/{documentId}/{fileName}`

## 7. Google Cloud Service Map
- **Frontend**: Next.js (Cloud Run)
- **Backend**: Node.js (Cloud Run)
- **Database**: Cloud SQL (PostgreSQL)
- **Auth**: Firebase Authentication
- **Storage**: Cloud Storage
- **AI/ML**: Gemini API
- **Background Jobs**: Cloud Tasks

## 8. Stage-by-Stage Build Roadmap
- **Phase 1 (MVP)**: Tenant Auth, Participant Registry, Core Coordination, Basic Rostering.
- **Phase 2 (Operations & Finance)**: Timesheets, Invoicing, Budget Tracking.
- **Phase 3 (Compliance & AI)**: Compliance Monitor, Plan Interpreter, AI Progress Reports.
- **Phase 4 (Scale)**: Advanced Analytics, External Integrations (NDIS API), Mobile App.
