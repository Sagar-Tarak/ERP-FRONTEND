import { Loader2 } from "lucide-react";
import { Button, type buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { DialogFooter } from "@/components/ui/dialog";
import type { ReactNode } from "react";

export function AppModalFooter({
  footer,
  onConfirm,
  onOpenChange,
  confirmText,
  cancelText,
  confirmVariant,
  isConfirming,
  confirmDisabled,
}: {
  footer?: ReactNode;
  onConfirm?: () => void | Promise<void>;
  onOpenChange: (open: boolean) => void;
  confirmText: string;
  cancelText: string;
  confirmVariant: VariantProps<typeof buttonVariants>["variant"];
  isConfirming: boolean;
  confirmDisabled: boolean;
}) {
  const content =
    footer ??
    (onConfirm ? (
      <>
        <Button
          type="button"
          variant="outline"
          disabled={isConfirming}
          onClick={() => onOpenChange(false)}
        >
          {cancelText}
        </Button>
        <Button
          type="button"
          variant={confirmVariant}
          disabled={isConfirming || confirmDisabled}
          onClick={() => void onConfirm()}
        >
          {isConfirming ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {confirmText}
        </Button>
      </>
    ) : null);
  return content ? (
    <DialogFooter className="mx-0 mb-0 rounded-b-xl border-t border-border/70 bg-muted/40 px-6 py-3">
      {content}
    </DialogFooter>
  ) : null;
}
