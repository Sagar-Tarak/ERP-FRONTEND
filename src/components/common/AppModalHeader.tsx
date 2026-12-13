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
    <DialogHeader className="border-b border-border/70 px-6 py-4">
      {title ? <DialogTitle>{title}</DialogTitle> : null}
      {description ? <DialogDescription>{description}</DialogDescription> : null}
    </DialogHeader>
  );
}
