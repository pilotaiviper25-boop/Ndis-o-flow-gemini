# Forge Platform Blueprint

## 1. Module List
- **Auth & Tenant Management:** Multi-tenant onboarding, role assignment.
- **Participant Registry:** CRM for NDIS participants, goals, and support plans.
- **Provider Portal:** Provider profiles, availability, and shift management.
- **Rostering & Scheduling:** Shift creation, provider matching, and calendar views.
- **Timesheets & Payroll:** Shift logging, approval workflows, and payroll exports.
- **Invoicing & Claims (NDIS):** Automated invoice generation, NDIS portal integration.
- **Case Notes & Compliance:** Secure logging, audit trails, and goal tracking.
- **Compliance & Procedures:** Secure document repository, procedure library, and audit trails.

## 2. Roles & Permissions Matrix
| Role | Participants | Rostering | Timesheets | Invoices | Case Notes | Settings |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin** | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD |
| **Coordinator** | CRUD | CRUD | Read/Approve | Read | CRUD | Read |
| **Provider** | Read | Read | Create | None | Create | None |
| **Participant** | Read | None | None | None | None | None |

## 3. Core Database Entity List
- **Organizations:** `orgId` (Tenant root)
- **Users:** `userId`, `orgId`, `role`
- **Participants:** `participantId`, `orgId`, `goals`
- **Providers:** `providerId`, `orgId`, `skills`
- **Shifts:** `shiftId`, `orgId`, `participantId`, `providerId`, `startTime`, `endTime`
- **Timesheets:** `timesheetId`, `shiftId`, `orgId`
- **Invoices:** `invoiceId`, `orgId`, `participantId`
- **CaseNotes:** `noteId`, `participantId`, `orgId`, `authorId`

## 4. Tenant Isolation Rules
- **Firestore:** All collections must be scoped by `orgId`: `/organizations/{orgId}/{collection}/{docId}`.
- **Auth:** Custom claims `orgId` injected into JWT. Rules enforce `request.auth.token.orgId == resource.data.orgId`.

## 5. AI Feature List
- **generateProgressSummary:** Generate concise summaries from raw notes.
- **generateIncidentDraft:** Create draft incident reports from raw input.
- **extractServiceNoteStructured:** Extract structured data from free-text notes.
- **complianceScanner:** Scan documents/notes for compliance issues.
- **documentClassifier:** Automatically categorize uploaded documents.
- **rosterGapExplainer:** Analyze roster gaps and suggest solutions.
- **planReconciliationAssistant:** Compare invoices/timesheets against NDIS plans.
- **certificationExpirySummary:** Summarize upcoming worker certification expiries.

## 6. AI Rules
- **Draft Assistance:** AI outputs are draft assistance only; they require explicit human approval in the workflow.
- **Structured Output:** Use JSON schemas for all incident, report, and extraction workflows.
- **Compliance Gates:** Mandatory human approval gates for all compliance-sensitive operations.

## 6. Storage Path Structure
All files are stored in a tenant-scoped structure:
```
storage/
  tenants/
    {tenant_id}/
      participants/
      workers/
      incidents/
      service-agreements/
      invoices/
      compliance/
      reports/
```

## 7. Google Cloud Service Map
- **Auth:** Firebase Authentication (Google Login + Custom Claims)
- **Database:** Firestore (Multi-tenant)
- **Storage:** Cloud Storage (Scoped by `orgId`)
- **Compute:** Cloud Run (Node.js/Express)
- **AI:** Vertex AI (Gemini API)

## 8. Stage-by-Stage Build Roadmap
- **Phase 1:** Core Foundation (Auth, Tenant Management, Dashboard)
- **Phase 2:** Participant Registry & Case Notes
- **Phase 3:** Rostering & Timesheets
- **Phase 4:** Invoicing & Claims
- **Phase 5:** AI Features & Advanced Analytics
