import { describe, expect, test } from "bun:test";
import { getColumnValue } from "../src/features/masters/column-value";

describe("master column values", () => {
  test("uses related labels instead of IDs", () => {
    expect(
      getColumnValue(
        { currencyId: "id", currency: { code: "INR" } },
        { key: "currencyId", displayPath: "currency.code" },
      ),
    ).toBe("INR");
  });
  test("does not expose ID when relation is missing", () => {
    expect(
      getColumnValue(
        { currencyId: "id", currency: null },
        { key: "currencyId", displayPath: "currency.code" },
      ),
    ).toBeUndefined();
  });
  test("preserves existing fallback and false values", () => {
    expect(
      getColumnValue(
        { active: false, name: "Name" },
        { key: "active", accessorFallback: ["name"] },
      ),
    ).toBe(false);
    expect(getColumnValue({ title: "Title" }, { key: "name", accessorFallback: ["title"] })).toBe(
      "Title",
    );
  });
});
