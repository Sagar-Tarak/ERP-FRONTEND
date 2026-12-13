import { useQuery } from "@tanstack/react-query";
import { getApi } from "@/services/api";
import type { AuditLogEntry } from "./audit-log.types";

export const AUDIT_LOGS_KEYS = {
  all: ["platform", "audit-logs"] as const,
};

export async function fetchAuditLogs(): Promise<AuditLogEntry[]> {
  return getApi<AuditLogEntry[]>("/platform/audit-logs");
}

export function useAuditLogsQuery() {
  return useQuery({
    queryKey: AUDIT_LOGS_KEYS.all,
    queryFn: fetchAuditLogs,
  });
}
