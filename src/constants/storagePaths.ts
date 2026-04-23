export const STORAGE_PATHS = {
  TENANT_ROOT: (tenantId: string) => `storage/tenants/${tenantId}`,
  PARTICIPANTS: (tenantId: string) => `storage/tenants/${tenantId}/participants`,
  WORKERS: (tenantId: string) => `storage/tenants/${tenantId}/workers`,
  INCIDENTS: (tenantId: string) => `storage/tenants/${tenantId}/incidents`,
  SERVICE_AGREEMENTS: (tenantId: string) => `storage/tenants/${tenantId}/service-agreements`,
  INVOICES: (tenantId: string) => `storage/tenants/${tenantId}/invoices`,
  COMPLIANCE: (tenantId: string) => `storage/tenants/${tenantId}/compliance`,
  REPORTS: (tenantId: string) => `storage/tenants/${tenantId}/reports`,
};
