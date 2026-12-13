import type { ReactNode } from "react";
import {
  AppDrawer,
  AppModal,
  type AppDrawerSide,
  type AppDrawerSize,
  type AppModalSize,
} from "@/components/common";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface FormSurfaceProps {
  mode: "modal" | "drawer" | "page";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  headerExtra?: ReactNode;
  modalSize: AppModalSize;
  drawerSize: AppDrawerSize;
  drawerSide: AppDrawerSide;
  children: ReactNode;
}

export function FormSurface({
  mode,
  open,
  onOpenChange,
  title,
  description,
  headerExtra,
  modalSize,
  drawerSize,
  drawerSide,
  children,
}: FormSurfaceProps) {
  if (mode === "modal") {
    return (
      <AppModal
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        description={description}
        size={modalSize}
      >
        {children}
      </AppModal>
    );
  }

  if (mode === "drawer") {
    return (
      <AppDrawer
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        description={description}
        size={drawerSize}
        side={drawerSide}
      >
        {children}
      </AppDrawer>
    );
  }

  return (
    <Card>
      {title || headerExtra ? (
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/70">
          <div>
            {title ? <CardTitle className="text-base">{title}</CardTitle> : null}
            {description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {headerExtra}
        </CardHeader>
      ) : null}
      <CardContent className="pt-6">{children}</CardContent>
    </Card>
  );
}
