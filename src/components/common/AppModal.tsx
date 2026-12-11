import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button, type buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

function buildActionFooter(props: {
  onOpenChange: (open: boolean) => void;
  onConfirm?: () => void | Promise<void>;
  confirmText: string;
  cancelText: string;
  confirmVariant: VariantProps<typeof buttonVariants>["variant"];
  isConfirming: boolean;
  confirmDisabled: boolean;
}) {
  if (!props.onConfirm) return null;
  const { onConfirm } = props;
  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={props.isConfirming}
        onClick={() => props.onOpenChange(false)}
      >
        {props.cancelText}
      </Button>
      <Button
        type="button"
        variant={props.confirmVariant}
        disabled={props.isConfirming || props.confirmDisabled}
        onClick={() => void onConfirm()}
      >
        {props.isConfirming ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {props.confirmText}
      </Button>
    </>
  );
}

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
  const renderedFooter =
    footer !== undefined
      ? footer
      : buildActionFooter({
          onOpenChange,
          onConfirm,
          confirmText,
          cancelText,
          confirmVariant,
          isConfirming,
          confirmDisabled,
        });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn(SIZE_CLASSES[size], "gap-0 overflow-hidden p-0", className)}
        onInteractOutside={closeOnOutsideClick ? undefined : (e) => e.preventDefault()}
      >
        {title || description ? (
          <DialogHeader className="border-b border-border/70 px-6 py-4">
            {title ? <DialogTitle>{title}</DialogTitle> : null}
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
        ) : null}

        <div className={cn("max-h-[75vh] overflow-y-auto px-6 py-4", bodyClassName)}>
          {children}
        </div>

        {renderedFooter ? (
          <DialogFooter className="mx-0 mb-0 rounded-b-xl border-t border-border/70 bg-muted/40 px-6 py-3">
            {renderedFooter}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
