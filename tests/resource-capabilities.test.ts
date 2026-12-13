import { describe, expect, test } from "bun:test";
import { editableFields, resourceCapabilities } from "../src/features/meta/resource-capabilities";

describe("resource metadata capabilities", () => {
  test("read-only metadata does not enable mutations", () => {
    expect(resourceCapabilities({ read: "masters:read" })).toEqual({
      create: false,
      update: false,
      delete: false,
    });
  });
  test("only granted mutations are enabled and noDelete overrides delete", () => {
    expect(resourceCapabilities({ create: "write", delete: "delete" }, true)).toEqual({
      create: true,
      update: false,
      delete: false,
    });
  });
  test("create-only and non-updateable fields are excluded from editing", () => {
    const fields = [
      { name: "name" },
      { name: "nature", createOnly: true },
      { name: "year", updateable: false },
    ];
    expect(editableFields(fields)).toEqual([{ name: "name" }]);
  });
});
