"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ConfirmActionDialog } from "@/components/confirm-action-dialog";
import { cn } from "@/lib/utils";

export type ToggleableModel =
  | "user"
  | "pandaProfile"
  | "bookingRequest"
  | "pandaReview"
  | "contactInquiry"
  | "ceremonyCategoryMaster"
  | "ceremonyMaster"
  | "locationMaster"
  | "bookingSlotMaster"
  | "languageMaster";

interface AdminActiveToggleProps {
  model: ToggleableModel;
  uuid: string;
  activeStatus: number;
  onToggled: (nextStatus: number) => void;
}

export function AdminActiveToggle({
  model,
  uuid,
  activeStatus,
  onToggled,
}: AdminActiveToggleProps) {
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const isActive = activeStatus === 1;
  const nextStatus = isActive ? 0 : 1;

  async function handleToggle() {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/toggle-status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, uuid, activeStatus: nextStatus }),
      });
      if (res.ok) {
        toast.success(nextStatus === 1 ? "Marked Active (1)" : "Marked Inactive (0)");
        onToggled(nextStatus);
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "Failed to update status");
      }
    } catch {
      toast.error("Failed to update status");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={saving}
        onClick={() => setConfirmOpen(true)}
        title={isActive ? "Click to set Inactive (0)" : "Click to set Active (1)"}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-label text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-50",
          isActive
            ? "bg-secondary-container text-on-secondary-container hover:opacity-85"
            : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
        )}
      >
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            isActive ? "bg-emerald-600" : "bg-on-surface-variant/60"
          )}
        />
        {isActive ? "Active" : "Inactive"}
      </button>

      <ConfirmActionDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={isActive ? "Deactivate Record?" : "Activate Record?"}
        description={
          isActive
            ? "Setting this record to Inactive (0) will hide it from the public pages."
            : "Setting this record to Active (1) will make it visible on the public pages."
        }
        confirmLabel={isActive ? "Set Inactive" : "Set Active"}
        variant={isActive ? "destructive" : "default"}
        loading={saving}
        onConfirm={handleToggle}
      />
    </>
  );
}
