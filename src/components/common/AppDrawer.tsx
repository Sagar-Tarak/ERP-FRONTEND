import type { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export type AppDrawerSize = "sm" | "md" | "lg" | "xl" | "full";
export type AppDrawerSide = "right" | "left" | "top" | "bottom";

const SIZE_CLASSES: Record<AppDrawerSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-3xl",
  full: "sm:max-w-full",
};

export interface AppDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  side?: AppDrawerSide;
  size?: AppDrawerSize;
  closeOnOutsideClick?: boolean;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AppDrawer({
  open,
  onOpenChange,
  title,
  description,
  side = "right",
  size = "md",
  closeOnOutsideClick = false,
  footer,
  children,
  className = "",
}: AppDrawerProps) {
  const isHorizontal = side === "left" || side === "right";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={`flex flex-col gap-0 p-0 ${
          isHorizontal ? `w-full ${SIZE_CLASSES[size]}` : ""
        } ${className}`}
        onInteractOutside={closeOnOutsideClick ? undefined : (e) => e.preventDefault()}
      >
        {title || description ? (
          <SheetHeader className="border-b border-border/70 px-6 py-4">
            {title ? <SheetTitle>{title}</SheetTitle> : null}
            {description ? <SheetDescription>{description}</SheetDescription> : null}
          </SheetHeader>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>

        {footer ? (
          <SheetFooter className="border-t border-border/70 px-6 py-3">{footer}</SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
