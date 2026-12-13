import { useState } from "react";
import { AppModal } from "./AppModal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface ReasonActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  reasonLabel?: string;
  placeholder?: string;
  confirmLabel?: string;
  variant?: "default" | "destructive";
  required?: boolean;
  isSubmitting?: boolean;
  onConfirm: (reason: string) => Promise<void> | void;
}

export function ReasonActionModal({
  open,
  onOpenChange,
  title,
  description,
  reasonLabel = "Reason",
  placeholder = "Enter reason...",
  confirmLabel = "Confirm",
  variant = "destructive",
  required = true,
  isSubmitting = false,
  onConfirm,
}: ReasonActionModalProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setReason("");
      setError(null);
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async () => {
    const trimmed = reason.trim();
    if (required && trimmed.length < 2) {
      setError(`${reasonLabel} is required`);
      return;
    }
    setError(null);
    await onConfirm(trimmed);
    setReason("");
    onOpenChange(false);
  };

  return (
    <AppModal
      open={open}
      onOpenChange={handleClose}
      title={title}
      description={description}
      size="sm"
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="reason-action-input">{reasonLabel}</Label>
          <Textarea
            id="reason-action-input"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={placeholder}
            rows={3}
          />
          {error ? <p className="text-xs text-destructive">{error}</p> : null}
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleClose(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant={variant}
            size="sm"
            onClick={() => void handleSubmit()}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : confirmLabel}
          </Button>
        </div>
      </div>
    </AppModal>
  );
}
