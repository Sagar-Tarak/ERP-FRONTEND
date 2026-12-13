import type { ReactNode } from "react";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function AppModalHeader({
  title,
  description,
}: {
  title?: ReactNode;
  description?: ReactNode;
}) {
  if (!title && !description) return null;
  return (
    <DialogHeader className="border-b border-border/70 bg-muted/30 px-4 py-4 pr-12 sm:px-6 sm:pr-12">
      {title ? <DialogTitle>{title}</DialogTitle> : null}
      {description ? <DialogDescription>{description}</DialogDescription> : null}
    </DialogHeader>
  );
}
