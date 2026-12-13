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
    <div className="px-3 pt-3 pb-1">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search menu..."
          className="h-8 bg-muted/40 pr-7 pl-8 text-xs"
        />
        {value ? (
          <button
            type="button"
            aria-label="Clear menu search"
            onClick={() => onChange("")}
            className="absolute top-1/2 right-2 -translate-y-1/2"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
