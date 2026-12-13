import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SidebarSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="px-2.5 pt-2.5 pb-1">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          aria-label="Search navigation"
          onChange={(event) => onChange(event.target.value)}
          placeholder="Find a page"
          className="h-8 rounded-md border-sidebar-border bg-background/70 pr-7 pl-8 text-xs shadow-none"
        />
        {value ? (
          <button
            type="button"
            aria-label="Clear menu search"
            onClick={() => onChange("")}
            className="absolute top-1/2 right-1.5 flex size-5 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring"
          >
            <X className="h-3 w-3" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
