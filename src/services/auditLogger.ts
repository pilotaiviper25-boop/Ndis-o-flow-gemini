export const auditLogger = {
  log: (tenantId: string, userId: string, action: string, entity: string, details: any) => {
    console.log(`[AUDIT] Tenant: ${tenantId}, User: ${userId}, Action: ${action}, Entity: ${entity}`, details);
    // In production, this would write to Cloud Audit Logs or a dedicated audit table in Cloud SQL
  }
};
