# Forge NDIS Platform - Master Guidelines

## Product Identity
- **Names**: Forge NDIS, NDIS FlowOS, ND-AI-ASSIST
- **Type**: Production-ready multi-tenant NDIS provider platform for Australian providers, coordinators, support workers, participants, and platform admins.
- **Full Feature Breakdown**: See `/FEATURES.md`.

## Core Principles
- **Production-Ready NDIS Provider SaaS**: Build for scale, security, and compliance.
- **Strict Multi-Tenancy**: 
    - One provider company = one tenant workspace.
    - Every provider, staff member, participant, booking, note, document, invoice, incident, message, and report MUST be tenant-scoped.
    - NO cross-tenant visibility.
## Secure Authentication & Authorization Flow
1. **Provider-Specific Entry**: User lands on a provider-specific sign-in page.
2. **Tenant Resolution**: The app resolves the provider `tenant_id` from the URL/domain.
3. **Identity Verification**: User signs into the correct Identity Platform tenant.
4. **Token Verification**: Backend verifies the ID token.
5. **Context Resolution**: Backend resolves `platform_user_id`, `tenant_id`, and `role` from the verified token/session.
6. **Session Issuance**: A secure, HTTP-only session cookie is issued.
7. **Context Injection**: Every protected request MUST include the verified `tenant_id` context from the session.

### Security Anti-Patterns (STRICTLY FORBIDDEN)
- **NEVER** trust raw `tenant_id` sent from the frontend.
- **NEVER** allow a user to switch tenants via query parameters.
- **NEVER** expose admin endpoints directly from the frontend.
- **Audit Logging**: Every sensitive action must be logged with user, tenant, entity, and change details.
- **AI-Assisted Drafts**: Use Gemini for drafting only where appropriate (e.g., progress notes, reports), with human-in-the-loop verification.

## Master Architecture
- **Frontend**: Next.js + TypeScript
- **Backend**: Node.js API and worker services
- **Compute**: Cloud Run
- **Database**: Cloud SQL for PostgreSQL
- **Identity**: Identity Platform (Firebase Auth style token verification)
- **AI**: Gemini on Vertex AI
- **Storage**: Cloud Storage
- **Automation**: Cloud Tasks
- **Security**: Secret Manager, App Check
- **Observability**: Cloud Monitoring, Cloud Audit Logs
- **CI/CD**: Artifact Registry, Cloud Build
- **Data Schema**: See `/SCHEMA.md` for core entities and tenant-scoping requirements.

## Data Rules
- **Tenant Enforcement**: Every tenant-owned table MUST include a `tenant_id` column.
- **Backend Verification**: Every tenant-owned action MUST verify the authenticated tenant context on the backend.
- **Frontend Untrusted**: Frontend MUST NEVER be trusted to determine tenancy or role.
- **Audit Logging**: All `create`/`update`/`delete` actions MUST log audit records for sensitive entities.
- **Storage Segregation**: Documents MUST be stored under tenant-specific paths.
- **Tenant Filtering**: Dashboards, exports, and searches MUST be tenant-filtered.

## AI Rules
- **Draft Assistance**: AI outputs are draft assistance only, unless explicitly approved in the workflow.
- **Structured Output**: Use structured JSON outputs for incident, report, and extraction workflows.
- **Human-in-the-loop**: Keep mandatory human approval gates for all compliance-sensitive operations.
