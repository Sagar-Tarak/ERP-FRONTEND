import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface StatusConfigEntry {
  label?: string;
  tone: StatusTone;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  success: "bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/15",
  warning: "bg-amber-500/12 text-amber-700 hover:bg-amber-500/15",
  danger: "bg-rose-500/12 text-rose-700 hover:bg-rose-500/15",
  info: "bg-sky-500/12 text-sky-700 hover:bg-sky-500/15",
  neutral: "bg-muted text-muted-foreground",
};

const DEFAULT_STATUS_MAP: Record<string, StatusConfigEntry> = {
  active: { label: "Active", tone: "success" },
  approved: { label: "Approved", tone: "success" },
  accepted: { label: "Accepted", tone: "success" },
  completed: { label: "Completed", tone: "success" },
  paid: { label: "Paid", tone: "success" },
  posted: { label: "Posted", tone: "success" },
  received: { label: "Received", tone: "success" },
  create: { label: "Create", tone: "success" },
  enabled: { label: "Enabled", tone: "success" },
  inactive: { label: "Inactive", tone: "neutral" },
  draft: { label: "Draft", tone: "neutral" },
  closed: { label: "Closed", tone: "neutral" },
  disabled: { label: "Disabled", tone: "neutral" },
  deprecated: { label: "Deprecated", tone: "neutral" },
  no_response: { label: "No Response", tone: "neutral" },
  pending: { label: "Pending", tone: "warning" },
  submitted: { label: "Submitted", tone: "warning" },
  under_review: { label: "Under Review", tone: "warning" },
  trial: { label: "Trial", tone: "warning" },
  suspended: { label: "Suspended", tone: "warning" },
  past_due: { label: "Past Due", tone: "warning" },
  overdue: { label: "Overdue", tone: "danger" },
  partially_received: { label: "Partially Received", tone: "info" },
  partially_paid: { label: "Partially Paid", tone: "info" },
  acknowledged: { label: "Acknowledged", tone: "info" },
  converted: { label: "Converted", tone: "info" },
  invited: { label: "Invited", tone: "info" },
  sent: { label: "Sent", tone: "info" },
  quoted: { label: "Quoted", tone: "info" },
  update: { label: "Update", tone: "info" },
  cancelled: { label: "Cancelled", tone: "danger" },
  rejected: { label: "Rejected", tone: "danger" },
  declined: { label: "Declined", tone: "danger" },
  blacklisted: { label: "Blacklisted", tone: "danger" },
  expired: { label: "Expired", tone: "danger" },
  failed: { label: "Failed", tone: "danger" },
  delete: { label: "Delete", tone: "danger" },
};

export interface StatusBadgeProps {
  status: string | boolean;
  label?: string;
  tone?: StatusTone;
  map?: Record<string, StatusConfigEntry>;
  className?: string;
}

function formatFallbackLabel(raw: string): string {
  return raw.replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function StatusBadge({ status, label, tone, map, className }: StatusBadgeProps) {
  const key = typeof status === "boolean" ? (status ? "active" : "inactive") : status.toLowerCase();
  const entry = map?.[key] ?? map?.[String(status)] ?? DEFAULT_STATUS_MAP[key];
  const resolvedTone = tone ?? entry?.tone ?? "neutral";
  const resolvedLabel = label ?? entry?.label ?? formatFallbackLabel(String(status));

  return (
    <Badge variant="secondary" className={cn(TONE_CLASSES[resolvedTone], className)}>
      {resolvedLabel}
    </Badge>
  );
}
