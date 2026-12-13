import { expect, test } from "bun:test";
import { workflowPolicySchema } from "../src/features/access/workflow-policy";
import { accessSchema } from "../src/features/access/access.api";
import { bootstrapSchema } from "../src/features/auth/api/auth.api";

test("workflow policy accepts known values and rejects malformed policies", () => {
  const policy = {
    prApprovalRequired: true,
    prSanctionRequired: false,
    allowDirectPo: true,
    poRequiresRfq: false,
    poApprovalRequired: true,
    grnRequiresMaterialIn: false,
    grnRequiresQc: false,
    grnRequiresInspection: false,
    invoiceMatchMode: "three_way_po_grn",
  };
  expect(workflowPolicySchema.safeParse(policy).success).toBe(true);
  expect(workflowPolicySchema.safeParse({ ...policy, invoiceMatchMode: "invalid" }).success).toBe(
    false,
  );
  expect(workflowPolicySchema.safeParse({ ...policy, unexpected: true }).success).toBe(false);
});

test("access and session responses validate workflow policy", () => {
  const policy = {
    prApprovalRequired: true,
    prSanctionRequired: false,
    allowDirectPo: true,
    poRequiresRfq: false,
    poApprovalRequired: true,
    grnRequiresMaterialIn: false,
    grnRequiresQc: false,
    grnRequiresInspection: false,
    invoiceMatchMode: "three_way_po_grn",
  };
  const access = {
    revision: 0,
    enabledModules: [],
    granularEntitlements: true,
    workflowPolicy: policy,
    workflowPresets: {},
    roles: [],
    catalog: { modules: [], permissions: [] },
    members: [],
    audit: [],
  };
  const session = {
    session: { id: "s", userId: "u", expiresAt: "date" },
    user: {
      id: "u",
      name: "User",
      email: "user@example.com",
      isSuperAdmin: false,
      roles: [],
      permissions: [],
      companyId: null,
      authorityRevision: 0,
      workflowPolicy: policy,
      contextError: null,
      companies: [],
    },
    navigation: [],
  };
  expect(accessSchema.safeParse(access).success).toBe(true);
  expect(accessSchema.safeParse({ ...access, workflowPolicy: {} }).success).toBe(false);
  expect(bootstrapSchema.safeParse(session).success).toBe(true);
  expect(
    bootstrapSchema.safeParse({ ...session, user: { ...session.user, workflowPolicy: {} } })
      .success,
  ).toBe(false);
});
