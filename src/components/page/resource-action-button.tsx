import { Link } from "react-router";
import { Can } from "@/components/auth/Can";
import { Button } from "@/components/ui/button";
import type { RowActionConfig } from "./create-resource-config";

export function ResourceActionButton<TData>({
  action,
  row,
}: {
  action: RowActionConfig<TData>;
  row: TData;
}) {
  if (action.show && !action.show(row)) return null;
  const Icon = action.icon;
  const label = typeof action.label === "function" ? action.label(row) : action.label;
  const className =
    typeof action.className === "function" ? action.className(row) : action.className;
  const button = action.to ? (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      asChild
      aria-label={label}
      title={label}
      className={className}
    >
      <Link to={action.to(row)}>
        <Icon className="h-3.5 w-3.5" />
      </Link>
    </Button>
  ) : (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      className={className}
      onClick={() => action.onClick?.(row)}
    >
      <Icon className="h-3.5 w-3.5" />
    </Button>
  );
  return action.permission ? <Can permission={action.permission}>{button}</Can> : button;
}
