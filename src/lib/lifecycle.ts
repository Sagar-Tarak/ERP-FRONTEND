export interface LifecycleBlocker {
  kind: "PERMISSION" | "LIFECYCLE" | "PHYSICAL" | "FINANCIAL";
  reason: string;
}

export interface LifecycleCapability {
  allowed: boolean;
  blockers: LifecycleBlocker[];
}

export interface LifecycleRecord {
  lifecycleCapabilities?: Record<string, LifecycleCapability | undefined>;
}

export function canDo(
  record: LifecycleRecord | null | undefined,
  action: string,
  fallback = false,
): boolean {
  return record?.lifecycleCapabilities?.[action]?.allowed ?? fallback;
}

export function getBlockReason(
  record: LifecycleRecord | null | undefined,
  action: string,
): string | undefined {
  return record?.lifecycleCapabilities?.[action]?.blockers[0]?.reason;
}
