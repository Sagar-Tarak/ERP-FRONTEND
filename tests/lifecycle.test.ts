import { describe, expect, test } from "bun:test";
import { canDo, getBlockReason } from "../src/lib/lifecycle";

describe("lifecycle capability helpers", () => {
  test("reads server lifecycleCapabilities and falls back when absent", () => {
    const record = {
      lifecycleCapabilities: {
        submit: { allowed: true, blockers: [] },
        approve: {
          allowed: false,
          blockers: [{ kind: "PERMISSION" as const, reason: "Missing pr:approve permission." }],
        },
      },
    };

    expect(canDo(record, "submit")).toBe(true);
    expect(canDo(record, "approve")).toBe(false);
    expect(getBlockReason(record, "approve")).toBe("Missing pr:approve permission.");
    expect(canDo(null, "edit", true)).toBe(true);
    expect(canDo(null, "edit")).toBe(false);
  });
});
