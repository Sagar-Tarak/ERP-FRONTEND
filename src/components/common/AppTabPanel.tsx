import type { ReactNode } from "react";
import { TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function AppTabPanel({
  value,
  content,
  keepMounted,
  className,
}: {
  value: string;
  content: ReactNode;
  keepMounted: boolean;
  className?: string;
}) {
  return (
    <TabsContent
      value={value}
      forceMount={keepMounted ? true : undefined}
      className={cn(keepMounted && "data-[state=inactive]:hidden", className)}
    >
      {content}
    </TabsContent>
  );
}
