import type { ReactNode } from "react";
import { type buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { VariantProps } from "class-variance-authority";

export type AppModalSize = "sm" | "md" | "lg" | "xl" | "2xl" | "full";

const SIZE_CLASSES: Record<AppModalSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-3xl",
  "2xl": "sm:max-w-5xl",
  full: "sm:max-w-[calc(100vw-3rem)]",
};

export interface AppModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  size?: AppModalSize;
  showCloseButton?: boolean;
  closeOnOutsideClick?: boolean;
  footer?: ReactNode;
  onConfirm?: () => void | Promise<void>;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: VariantProps<typeof buttonVariants>["variant"];
  isConfirming?: boolean;
  confirmDisabled?: boolean;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

import { AppModalFooter } from "./AppModalFooter";
import { AppModalHeader } from "./AppModalHeader";

export function AppModal({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  showCloseButton = true,
  closeOnOutsideClick = false,
  footer,
  onConfirm,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant = "default",
  isConfirming = false,
  confirmDisabled = false,
  children,
  className,
  bodyClassName,
}: AppModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn(SIZE_CLASSES[size], "gap-0 overflow-hidden p-0 shadow-xl", className)}
        onInteractOutside={closeOnOutsideClick ? undefined : (e) => e.preventDefault()}
      >
        <AppModalHeader title={title} description={description} />

        <div
          className={cn(
            "max-h-[min(75dvh,48rem)] overflow-y-auto px-4 py-5 sm:px-6",
            bodyClassName,
          )}
        >
          {children}
        </div>

        <AppModalFooter
          footer={footer}
          onConfirm={onConfirm}
          onOpenChange={onOpenChange}
          confirmText={confirmText}
          cancelText={cancelText}
          confirmVariant={confirmVariant}
          isConfirming={isConfirming}
          confirmDisabled={confirmDisabled}
        />
      </DialogContent>
    </Dialog>
  );
}
