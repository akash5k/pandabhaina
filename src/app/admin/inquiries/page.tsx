"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminActiveToggle } from "@/components/admin-active-toggle";
import {
  AdminDataTable,
  type DataTableColumn,
  type DataTableQuery,
} from "@/components/admin-data-table";
import { AdminShell } from "@/components/admin-shell";
import { ConfirmActionDialog } from "@/components/confirm-action-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface InquiryItem {
  id: number;
  uuid: string;
  name: string;
  contactInfo: string;
  message: string;
  status: string;
  activeStatus: number;
  createdAt: string;
}

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "New", value: "NEW" },
  { label: "Resolved", value: "RESOLVED" },
];

export default function AdminInquiriesPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState<DataTableQuery>({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [items, setItems] = useState<InquiryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [confirmTarget, setConfirmTarget] = useState<
    | { type: "toggle"; item: InquiryItem }
    | { type: "delete"; item: InquiryItem }
    | null
  >(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(query.page),
        limit: String(query.limit),
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
      });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (query.search) params.set("search", query.search);

      try {
        const res = await fetch(`/api/admin/inquiries?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setItems(data.items ?? []);
          setTotal(data.total ?? 0);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") setItems([]);
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [statusFilter, query, refreshTick]);

  async function toggleStatus(item: InquiryItem) {
    const nextStatus = item.status === "RESOLVED" ? "NEW" : "RESOLVED";
    const res = await fetch(`/api/admin/inquiries/${item.uuid}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast.success(
        nextStatus === "RESOLVED" ? "Marked as resolved" : "Reopened inquiry"
      );
      setRefreshTick((t) => t + 1);
    } else {
      toast.error("Failed to update inquiry");
    }
  }

  async function handleDelete(uuid: string) {
    const res = await fetch(`/api/admin/inquiries/${uuid}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Inquiry deleted");
      setRefreshTick((t) => t + 1);
    } else {
      toast.error("Failed to delete inquiry");
    }
  }

  const columns: DataTableColumn<InquiryItem>[] = [
    {
      key: "name",
      label: "Sender",
      sortable: true,
      render: (item) => (
        <div className="flex flex-col">
          <span className="font-body text-[15px] text-secondary font-medium">
            {item.name}
          </span>
          <span className="font-body text-[13px] text-on-surface-variant">
            {item.contactInfo}
          </span>
        </div>
      ),
    },
    {
      key: "message",
      label: "Message",
      render: (item) => (
        <p className="font-body text-[13px] text-on-surface-variant max-w-md line-clamp-2">
          {item.message}
        </p>
      ),
    },
    {
      key: "createdAt",
      label: "Received",
      sortable: true,
      render: (item) => (
        <span className="font-body text-[13px] text-on-surface-variant tabular-nums">
          {new Date(item.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "status",
      label: "Inquiry Status",
      sortable: true,
      render: (item) => (
        <Badge
          className={
            item.status === "RESOLVED"
              ? "rounded-full bg-secondary-container text-on-secondary-container border-0"
              : "rounded-full bg-tertiary-container text-on-tertiary-container border-0"
          }
        >
          {item.status === "RESOLVED" ? "Resolved" : "New"}
        </Badge>
      ),
    },
    {
      key: "activeStatus",
      label: "Active",
      render: (item) => (
        <AdminActiveToggle
          model="contactInquiry"
          uuid={item.uuid}
          activeStatus={item.activeStatus ?? 1}
          onToggled={(next) =>
            setItems((prev) =>
              prev.map((i) =>
                i.uuid === item.uuid ? { ...i, activeStatus: next } : i
              )
            )
          }
        />
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setConfirmTarget({ type: "toggle", item })}
            className="text-primary hover:bg-primary/10 h-8 px-2.5"
          >
            {item.status === "RESOLVED" ? (
              <>
                <RotateCcw className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                Reopen
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                Resolve
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setConfirmTarget({ type: "delete", item })}
            className="text-destructive hover:bg-destructive/10 h-8 px-2.5"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
            Support
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
            Contact Inquiries
          </h1>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter inquiries by status"
        >
          {STATUS_FILTERS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setQuery((prev) => ({ ...prev, page: 1 }));
                }}
                aria-pressed={active}
                className={cn(
                  "px-4 py-2 rounded-full font-label text-[12px] font-medium transition-colors",
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-lowest border border-outline-variant text-secondary hover:bg-surface-container-low"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <AdminDataTable
        columns={columns}
        data={items}
        total={total}
        page={query.page}
        limit={query.limit}
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        loading={loading}
        searchPlaceholder="Search by name, contact, or message..."
        ariaLabel="Contact inquiries list"
        getRowKey={(item) => item.uuid}
        onQueryChange={(next) => setQuery((prev) => ({ ...prev, ...next }))}
        renderMobileCard={(item) => (
          <div className="p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-body text-[15px] text-secondary font-medium">
                  {item.name}
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {item.contactInfo}
                </p>
              </div>
              <Badge
                className={
                  item.status === "RESOLVED"
                    ? "rounded-full bg-secondary-container text-on-secondary-container border-0"
                    : "rounded-full bg-tertiary-container text-on-tertiary-container border-0"
                }
              >
                {item.status === "RESOLVED" ? "Resolved" : "New"}
              </Badge>
            </div>
            <p className="font-body text-[13px] text-on-surface-variant">
              {item.message}
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmTarget({ type: "toggle", item })}
              >
                {item.status === "RESOLVED" ? "Reopen" : "Resolve"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmTarget({ type: "delete", item })}
                className="text-destructive"
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      />

      <ConfirmActionDialog
        open={Boolean(confirmTarget)}
        onOpenChange={(open) => {
          if (!open) setConfirmTarget(null);
        }}
        title={
          confirmTarget?.type === "delete"
            ? "Delete Inquiry?"
            : confirmTarget?.item.status === "RESOLVED"
              ? "Reopen Inquiry?"
              : "Resolve Inquiry?"
        }
        description={
          confirmTarget?.type === "delete"
            ? `Permanently delete the inquiry from ${confirmTarget.item.name}?`
            : confirmTarget
              ? `Mark the inquiry from ${confirmTarget.item.name} as ${
                  confirmTarget.item.status === "RESOLVED" ? "New" : "Resolved"
                }?`
              : ""
        }
        confirmLabel={
          confirmTarget?.type === "delete"
            ? "Delete"
            : confirmTarget?.item.status === "RESOLVED"
              ? "Reopen"
              : "Resolve"
        }
        variant={confirmTarget?.type === "delete" ? "destructive" : "default"}
        onConfirm={async () => {
          if (!confirmTarget) return;
          if (confirmTarget.type === "delete") {
            await handleDelete(confirmTarget.item.uuid);
          } else {
            await toggleStatus(confirmTarget.item);
          }
        }}
      />
    </AdminShell>
  );
}
