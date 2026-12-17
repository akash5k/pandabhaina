"use client";

import { useEffect, useState } from "react";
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

type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

interface AdminBooking {
  id: number;
  uuid: string;
  devoteeName: string;
  ceremony: string;
  city: string;
  preferredDate: string;
  slotLabel: string | null;
  status: BookingStatus;
  activeStatus: number;
  panda: { uuid: string; name: string } | null;
}

const STATUS_FILTERS: { label: string; value: "all" | BookingStatus }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "PENDING" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function bookingStatusBadge(status: BookingStatus) {
  if (status === "CONFIRMED") {
    return (
      <Badge className="rounded-full bg-secondary-container text-on-secondary-container hover:bg-secondary-container font-label text-[12px] font-medium border-0">
        Confirmed
      </Badge>
    );
  }
  if (status === "COMPLETED") {
    return (
      <Badge className="rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container font-label text-[12px] font-medium border-0">
        Completed
      </Badge>
    );
  }
  if (status === "CANCELLED") {
    return (
      <Badge className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/10 font-label text-[12px] font-medium border-0">
        Cancelled
      </Badge>
    );
  }
  return (
    <Badge className="rounded-full bg-tertiary-container text-on-tertiary-container hover:bg-tertiary-container font-label text-[12px] font-medium border-0">
      Pending
    </Badge>
  );
}

export default function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>(
    "all"
  );
  const [query, setQuery] = useState<DataTableQuery>({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingUuid, setUpdatingUuid] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    uuid: string;
    devoteeName: string;
    status: BookingStatus;
  } | null>(null);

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
        const res = await fetch(`/api/admin/bookings?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setBookings(data.bookings ?? []);
          setTotal(data.total ?? 0);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setBookings([]);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [statusFilter, query]);

  async function updateBookingStatus(uuid: string, status: BookingStatus) {
    setUpdatingUuid(uuid);
    try {
      const res = await fetch(`/api/bookings/${uuid}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to update booking status.");
        return;
      }

      toast.success(`Booking marked as ${status.toLowerCase()}`);
      setBookings((prev) =>
        statusFilter !== "all" && statusFilter !== status
          ? prev.filter((b) => b.uuid !== uuid)
          : prev.map((b) => (b.uuid === uuid ? { ...b, status } : b))
      );
    } catch {
      toast.error("Unable to update booking status.");
    } finally {
      setUpdatingUuid(null);
    }
  }

  function renderActions(booking: AdminBooking) {
    const busy = updatingUuid === booking.uuid;

    if (booking.status === "COMPLETED" || booking.status === "CANCELLED") {
      return (
        <span className="font-body text-[12px] text-on-surface-variant">
          No actions
        </span>
      );
    }

    return (
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {booking.status === "PENDING" ? (
          <Button
            size="sm"
            disabled={busy}
            onClick={() =>
              setConfirmAction({
                uuid: booking.uuid,
                devoteeName: booking.devoteeName,
                status: "CONFIRMED",
              })
            }
            className="rounded-full bg-primary text-on-primary hover:bg-primary-container h-7 px-3 text-[12px]"
          >
            Confirm
          </Button>
        ) : null}
        {booking.status === "CONFIRMED" ? (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() =>
              setConfirmAction({
                uuid: booking.uuid,
                devoteeName: booking.devoteeName,
                status: "COMPLETED",
              })
            }
            className="rounded-full border-outline-variant text-secondary h-7 px-3 text-[12px]"
          >
            Complete
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          disabled={busy}
          onClick={() =>
            setConfirmAction({
              uuid: booking.uuid,
              devoteeName: booking.devoteeName,
              status: "CANCELLED",
            })
          }
          className="rounded-full text-destructive hover:bg-destructive/10 h-7 px-3 text-[12px]"
        >
          Cancel
        </Button>
      </div>
    );
  }

  const columns: DataTableColumn<AdminBooking>[] = [
    {
      key: "devoteeName",
      label: "Devotee",
      sortable: true,
      render: (booking) => (
        <span className="font-body text-[15px] text-secondary font-medium">
          {booking.devoteeName}
        </span>
      ),
    },
    {
      key: "ceremony",
      label: "Ceremony",
      sortable: true,
      render: (booking) => (
        <span className="font-body text-[15px] text-on-surface-variant">
          {booking.ceremony}
        </span>
      ),
    },
    {
      key: "panda",
      label: "Assigned Panda",
      render: (booking) => (
        <span className="font-body text-[15px] text-on-surface">
          {booking.panda?.name ?? "Unassigned"}
        </span>
      ),
    },
    {
      key: "city",
      label: "City",
      sortable: true,
      render: (booking) => (
        <span className="font-body text-[13px] text-on-surface-variant">
          {booking.city}
        </span>
      ),
    },
    {
      key: "preferredDate",
      label: "Date & Slot",
      sortable: true,
      render: (booking) => (
        <div className="flex flex-col">
          <span className="font-body text-[13px] text-on-surface-variant tabular-nums">
            {new Date(booking.preferredDate).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
          {booking.slotLabel ? (
            <span className="font-body text-[12px] text-on-surface-variant/80">
              {booking.slotLabel}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      key: "status",
      label: "Booking Status",
      sortable: true,
      render: (booking) => bookingStatusBadge(booking.status),
    },
    {
      key: "activeStatus",
      label: "Active",
      render: (booking) => (
        <AdminActiveToggle
          model="bookingRequest"
          uuid={booking.uuid}
          activeStatus={booking.activeStatus ?? 1}
          onToggled={(next) =>
            setBookings((prev) =>
              prev.map((b) =>
                b.uuid === booking.uuid ? { ...b, activeStatus: next } : b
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
      render: (booking) => renderActions(booking),
    },
  ];

  return (
    <AdminShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
            Ceremony Coordination
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
            Booking Requests
          </h1>
        </div>

        {/* Status Filter Pills */}
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter bookings by status"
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
        data={bookings}
        total={total}
        page={query.page}
        limit={query.limit}
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        loading={loading}
        searchPlaceholder="Search by devotee, ceremony, city, or Panda..."
        ariaLabel="Puja booking requests"
        getRowKey={(booking) => booking.uuid}
        onQueryChange={(next) => setQuery((prev) => ({ ...prev, ...next }))}
        renderMobileCard={(booking) => (
          <div className="p-4 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-body text-[15px] text-secondary font-medium">
                  {booking.devoteeName}
                </p>
                <p className="font-body text-[13px] text-on-surface-variant">
                  {booking.ceremony} • {booking.city}
                </p>
              </div>
              {bookingStatusBadge(booking.status)}
            </div>
            <div className="flex items-center justify-between text-[13px] text-on-surface-variant">
              <span>{booking.panda?.name ?? "Unassigned"}</span>
              <span className="tabular-nums">
                {new Date(booking.preferredDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="pt-1 flex justify-end">{renderActions(booking)}</div>
          </div>
        )}
      />

      <ConfirmActionDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={
          confirmAction?.status === "CANCELLED"
            ? "Cancel Booking?"
            : confirmAction?.status === "COMPLETED"
              ? "Mark Booking Completed?"
              : "Confirm Booking?"
        }
        description={
          confirmAction
            ? `Update ${confirmAction.devoteeName}'s booking status to ${confirmAction.status.toLowerCase()}?`
            : ""
        }
        confirmLabel={
          confirmAction?.status === "CANCELLED"
            ? "Cancel Booking"
            : confirmAction?.status === "COMPLETED"
              ? "Complete"
              : "Confirm"
        }
        variant={
          confirmAction?.status === "CANCELLED" ? "destructive" : "default"
        }
        onConfirm={async () => {
          if (confirmAction) {
            await updateBookingStatus(
              confirmAction.uuid,
              confirmAction.status
            );
          }
        }}
      />
    </AdminShell>
  );
}
