"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Eye, Star, Trash2, XCircle } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

interface ReviewItem {
  id: number;
  uuid: string;
  reviewerName: string;
  ceremony: string;
  city: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  activeStatus: number;
  createdAt: string;
  panda: {
    uuid: string;
    name: string;
    city: string | null;
  };
}

const STATUS_FILTERS: { label: string; value: "all" | ReviewStatus }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
];

function reviewStatusBadge(status: ReviewStatus) {
  if (status === "APPROVED") {
    return (
      <Badge className="rounded-full bg-secondary-container text-on-secondary-container border-0">
        Approved
      </Badge>
    );
  }
  if (status === "REJECTED") {
    return (
      <Badge className="rounded-full bg-destructive/10 text-destructive border-0">
        Rejected
      </Badge>
    );
  }
  return (
    <Badge className="rounded-full bg-tertiary-container text-on-tertiary-container border-0">
      Pending
    </Badge>
  );
}

export default function AdminReviewsPage() {
  const [statusFilter, setStatusFilter] = useState<"all" | ReviewStatus>("all");
  const [query, setQuery] = useState<DataTableQuery>({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [viewTarget, setViewTarget] = useState<ReviewItem | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<
    | { type: "status"; item: ReviewItem; nextStatus: ReviewStatus }
    | { type: "delete"; item: ReviewItem }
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
        const res = await fetch(`/api/admin/reviews?${params.toString()}`, {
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

  async function updateReviewStatus(uuid: string, nextStatus: ReviewStatus) {
    const res = await fetch(`/api/admin/reviews/${uuid}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast.success(
        nextStatus === "APPROVED"
          ? "Review approved and published"
          : "Review rejected"
      );
      setRefreshTick((t) => t + 1);
    } else {
      toast.error("Failed to update review");
    }
  }

  async function handleDelete(uuid: string) {
    const res = await fetch(`/api/admin/reviews/${uuid}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Review deleted");
      setRefreshTick((t) => t + 1);
    } else {
      toast.error("Failed to delete review");
    }
  }

  const columns: DataTableColumn<ReviewItem>[] = [
    {
      key: "reviewerName",
      label: "Devotee & Panda",
      sortable: true,
      render: (item) => (
        <div className="flex flex-col">
          <span className="font-body text-[15px] text-secondary font-medium">
            {item.reviewerName}
          </span>
          <span className="font-body text-[12px] text-on-surface-variant">
            For {item.panda.name}
          </span>
        </div>
      ),
    },
    {
      key: "ceremony",
      label: "Ceremony",
      sortable: true,
      render: (item) => (
        <div className="flex flex-col">
          <span className="font-body text-[14px] text-secondary">
            {item.ceremony}
          </span>
          <span className="font-body text-[12px] text-on-surface-variant">
            {item.city}
          </span>
        </div>
      ),
    },
    {
      key: "rating",
      label: "Rating",
      sortable: true,
      render: (item) => (
        <div className="inline-flex items-center gap-1 font-label text-[13px] font-semibold text-secondary tabular-nums">
          <Star
            className="w-3.5 h-3.5 fill-primary text-primary"
            aria-hidden="true"
          />
          {item.rating}/5
        </div>
      ),
    },
    {
      key: "comment",
      label: "Comment",
      render: (item) => (
        <p className="font-body text-[13px] text-on-surface-variant max-w-xs line-clamp-2">
          {item.comment}
        </p>
      ),
    },
    {
      key: "status",
      label: "Moderation",
      sortable: true,
      render: (item) => reviewStatusBadge(item.status),
    },
    {
      key: "activeStatus",
      label: "Active",
      render: (item) => (
        <AdminActiveToggle
          model="pandaReview"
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
        <div className="flex items-center justify-end gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setViewTarget(item)}
            className="text-secondary hover:bg-surface-container h-8 px-2.5"
            title="View full review"
            aria-label={`View full review by ${item.reviewerName}`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
          {item.status !== "APPROVED" ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                setConfirmTarget({
                  type: "status",
                  item,
                  nextStatus: "APPROVED",
                })
              }
              className="text-emerald-700 hover:bg-emerald-500/10 h-8 px-2.5"
              title="Approve review"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
              Approve
            </Button>
          ) : null}
          {item.status !== "REJECTED" ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                setConfirmTarget({
                  type: "status",
                  item,
                  nextStatus: "REJECTED",
                })
              }
              className="text-amber-700 hover:bg-amber-500/10 h-8 px-2.5"
              title="Reject review"
            >
              <XCircle className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
              Reject
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setConfirmTarget({ type: "delete", item })}
            className="text-destructive hover:bg-destructive/10 h-8 px-2.5"
            title="Delete review"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="flex flex-col gap-1">
        <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
          Moderation
        </span>
        <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
          Panda Reviews
        </h1>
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
        searchPlaceholder="Search devotee, panda, ceremony, or comment..."
        ariaLabel="Panda reviews moderation list"
        getRowKey={(item) => item.uuid}
        onQueryChange={(next) => setQuery((prev) => ({ ...prev, ...next }))}
        toolbarExtra={
          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => {
                  setStatusFilter(f.value);
                  setQuery((prev) => ({ ...prev, page: 1 }));
                }}
                className={cn(
                  "rounded-full px-3.5 py-1.5 font-label text-[13px] font-medium transition-colors cursor-pointer",
                  statusFilter === f.value
                    ? "bg-secondary text-on-secondary"
                    : "bg-surface text-on-surface-variant border border-outline-variant hover:bg-surface-container-low"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
        renderMobileCard={(item) => (
          <div className="p-4 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-body text-[15px] text-secondary font-medium">
                  {item.reviewerName} • ★ {item.rating}/5
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {item.panda.name} • {item.ceremony} ({item.city})
                </p>
              </div>
              {reviewStatusBadge(item.status)}
            </div>
            <p className="font-body text-[13px] text-on-surface-variant">
              {item.comment}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setViewTarget(item)}
                className="text-secondary"
              >
                <Eye className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                View
              </Button>
              {item.status !== "APPROVED" ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setConfirmTarget({
                      type: "status",
                      item,
                      nextStatus: "APPROVED",
                    })
                  }
                  className="text-emerald-700"
                >
                  Approve
                </Button>
              ) : null}
              {item.status !== "REJECTED" ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setConfirmTarget({
                      type: "status",
                      item,
                      nextStatus: "REJECTED",
                    })
                  }
                  className="text-amber-700"
                >
                  Reject
                </Button>
              ) : null}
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

      <Dialog
        open={Boolean(viewTarget)}
        onOpenChange={(open) => {
          if (!open) setViewTarget(null);
        }}
      >
        <DialogContent className="bg-surface-container-lowest border-outline-variant sm:max-w-lg">
          {viewTarget ? (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between gap-2 pr-6">
                  <DialogTitle className="font-title text-[20px] text-secondary">
                    Review by {viewTarget.reviewerName}
                  </DialogTitle>
                  {reviewStatusBadge(viewTarget.status)}
                </div>
                <DialogDescription className="font-body text-[13px] text-on-surface-variant">
                  For {viewTarget.panda.name} • {viewTarget.ceremony} (
                  {viewTarget.city})
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-4 pt-2">
                <div className="flex items-center justify-between">
                  <div
                    className="inline-flex items-center gap-1 text-primary"
                    aria-label={`${viewTarget.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={cn(
                          "w-4 h-4",
                          idx < viewTarget.rating
                            ? "fill-primary text-primary"
                            : "text-outline-variant"
                        )}
                        aria-hidden="true"
                      />
                    ))}
                    <span className="ml-1.5 font-label text-[13px] font-semibold text-secondary tabular-nums">
                      {viewTarget.rating}/5
                    </span>
                  </div>
                  <span className="font-body text-[12px] text-on-surface-variant">
                    {new Date(viewTarget.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="rounded-xl border border-outline-variant bg-surface p-4">
                  <p className="font-body text-[14px] leading-[22px] text-secondary whitespace-pre-line">
                    {viewTarget.comment}
                  </p>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  {viewTarget.status !== "APPROVED" ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        const target = viewTarget;
                        setViewTarget(null);
                        setConfirmTarget({
                          type: "status",
                          item: target,
                          nextStatus: "APPROVED",
                        });
                      }}
                      className="rounded-full bg-primary text-on-primary hover:bg-primary-container"
                    >
                      <CheckCircle2
                        className="w-3.5 h-3.5 mr-1"
                        aria-hidden="true"
                      />
                      Approve
                    </Button>
                  ) : null}
                  {viewTarget.status !== "REJECTED" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const target = viewTarget;
                        setViewTarget(null);
                        setConfirmTarget({
                          type: "status",
                          item: target,
                          nextStatus: "REJECTED",
                        });
                      }}
                      className="rounded-full border-outline-variant text-amber-700"
                    >
                      <XCircle
                        className="w-3.5 h-3.5 mr-1"
                        aria-hidden="true"
                      />
                      Reject
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setViewTarget(null)}
                    className="rounded-full border-outline-variant"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={Boolean(confirmTarget)}
        onOpenChange={(open) => {
          if (!open) setConfirmTarget(null);
        }}
        title={
          confirmTarget?.type === "delete"
            ? "Delete Review?"
            : confirmTarget?.nextStatus === "APPROVED"
              ? "Approve Review?"
              : "Reject Review?"
        }
        description={
          confirmTarget?.type === "delete"
            ? `Permanently delete ${confirmTarget.item.reviewerName}'s review?`
            : confirmTarget?.nextStatus === "APPROVED"
              ? `Publish ${confirmTarget.item.reviewerName}'s ${confirmTarget.item.rating}-star review for ${confirmTarget.item.panda.name}?`
              : confirmTarget
                ? `Reject ${confirmTarget.item.reviewerName}'s review so it stays hidden from public pages?`
                : ""
        }
        confirmLabel={
          confirmTarget?.type === "delete"
            ? "Delete"
            : confirmTarget?.nextStatus === "APPROVED"
              ? "Approve"
              : "Reject"
        }
        variant={
          confirmTarget?.type === "delete" ||
          confirmTarget?.nextStatus === "REJECTED"
            ? "destructive"
            : "default"
        }
        onConfirm={async () => {
          if (!confirmTarget) return;
          if (confirmTarget.type === "delete") {
            await handleDelete(confirmTarget.item.uuid);
          } else {
            await updateReviewStatus(
              confirmTarget.item.uuid,
              confirmTarget.nextStatus
            );
          }
        }}
      />
    </AdminShell>
  );
}
