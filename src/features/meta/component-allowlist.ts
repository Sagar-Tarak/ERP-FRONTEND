import type { ResourceMeta } from "./meta.api";

type Widget = ResourceMeta["fields"][number]["widget"];
export const COMPONENT_ALLOWLIST = {
  text: "text",
  textarea: "textarea",
  number: "quantity",
  decimal: "text",
  select: "select",
  "async-select": "select",
  switch: "switch",
  date: "date",
} as const satisfies Record<Widget, string>;
