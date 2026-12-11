export interface AuditLogEntry {
  id: string;
  companyId?: string | null;
  userId?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  action: "create" | "update" | "delete" | "login" | "logout" | "export" | "approve" | "reject";
  tableName: string;
  recordId: string;
  oldValues?: unknown;
  newValues?: unknown;
  createdAt: string;
}
