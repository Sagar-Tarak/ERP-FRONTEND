import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { AppModal, StatusBadge } from "@/components/common";
import { createDataTableColumnHelper, DataTable } from "@/components/data-table";
import { AppPageContainer } from "@/components/pro";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { useAuditLogsQuery } from "./audit-logs.api";
import type { AuditLogEntry } from "./audit-log.types";

const col = createDataTableColumnHelper<AuditLogEntry>();
const EMPTY_LOGS: AuditLogEntry[] = [];

export default function AuditLogsPage() {
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const logsQuery = useAuditLogsQuery();

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("createdAt", {
          header: "Date",
          size: 130,
          cell: ({ getValue }) => formatDate(getValue()),
        }),
        col.accessor("actorEmail", {
          header: "Actor",
          size: 200,
          cell: ({ row }) => row.original.actorName || row.original.actorEmail || "System",
        }),
        col.accessor("action", {
          header: "Action",
          size: 110,
          cell: ({ getValue }) => <StatusBadge status={getValue()} />,
        }),
        col.accessor("tableName", { header: "Resource", size: 180 }),
        col.accessor("recordId", { header: "Record ID", size: 220 }),
        col.display({
          id: "__details__",
          header: "Details",
          size: 90,
          cell: ({ row }) => (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Inspect audit log"
              onClick={() => setSelectedLog(row.original)}
            >
              <Eye className="h-3.5 w-3.5" />
            </Button>
          ),
        }),
      ]),
    [],
  );

  return (
    <AppPageContainer title="Platform Audit Logs">
      <DataTable<AuditLogEntry>
        data={logsQuery.data ?? EMPTY_LOGS}
        columns={columns}
        getRowId={(row) => row.id}
        isLoading={logsQuery.isLoading}
        isRefreshing={logsQuery.isFetching}
        error={logsQuery.error}
        onRefresh={() => void logsQuery.refetch()}
        searchPlaceholder="Search actor, action, resource..."
      />

      <AppModal
        open={Boolean(selectedLog)}
        onOpenChange={(open) => {
          if (!open) setSelectedLog(null);
        }}
        title="Audit Event Details"
        size="lg"
      >
        {selectedLog ? (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/40 p-3">
              <div>
                <span className="text-muted-foreground">Action:</span>{" "}
                <strong className="uppercase">{selectedLog.action}</strong>
              </div>
              <div>
                <span className="text-muted-foreground">Resource:</span>{" "}
                <strong>{selectedLog.tableName}</strong>
              </div>
              <div>
                <span className="text-muted-foreground">Actor:</span>{" "}
                <strong>{selectedLog.actorEmail ?? selectedLog.userId ?? "System"}</strong>
              </div>
              <div>
                <span className="text-muted-foreground">Record ID:</span>{" "}
                <strong className="break-all">{selectedLog.recordId}</strong>
              </div>
            </div>

            {selectedLog.oldValues ? (
              <div>
                <p className="mb-1 font-medium text-muted-foreground">Previous Values</p>
                <pre className="max-h-48 overflow-auto rounded-lg bg-muted/50 p-3 text-[11px]">
                  {JSON.stringify(selectedLog.oldValues, null, 2)}
                </pre>
              </div>
            ) : null}

            {selectedLog.newValues ? (
              <div>
                <p className="mb-1 font-medium text-muted-foreground">New Values</p>
                <pre className="max-h-48 overflow-auto rounded-lg bg-muted/50 p-3 text-[11px]">
                  {JSON.stringify(selectedLog.newValues, null, 2)}
                </pre>
              </div>
            ) : null}
          </div>
        ) : null}
      </AppModal>
    </AppPageContainer>
  );
}
