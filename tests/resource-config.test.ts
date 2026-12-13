import { describe, expect, test } from "bun:test";
import { useResourceConfig } from "../src/components/page/use-resource-config";

describe("resource config resolution", () => {
  test("uses defaults and stable row identifiers", () => {
    const resolved = useResourceConfig<{ id?: string | number }, Record<string, unknown>>({});
    expect(resolved.title).toBe("");
    expect(resolved.entityName).toBe("Record");
    expect(resolved.columns).toEqual([]);
    expect(resolved.getRowId({ id: 42 }, 3)).toBe("42");
    expect(resolved.getRowId({}, 3)).toBe("3");
    expect(resolved.permissions).toBeUndefined();
  });

  test("prefers overrides and merges explicit permissions over prefix", () => {
    const config = {
      title: "Configured",
      entityName: "Item",
      columns: [],
      permissionPrefix: "items",
    };
    const resolved = useResourceConfig({
      config,
      title: "Override",
      permissions: { delete: undefined },
    });
    expect(resolved.title).toBe("Override");
    expect(resolved.entityName).toBe("Item");
    expect(resolved.permissions).toEqual({
      create: "items:create",
      update: "items:update",
      delete: undefined,
    });
  });
});
