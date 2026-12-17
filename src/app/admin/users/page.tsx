"use client";

import { useEffect, useState } from "react";
import { AdminActiveToggle } from "@/components/admin-active-toggle";
import {
  AdminDataTable,
  type DataTableColumn,
  type DataTableQuery,
} from "@/components/admin-data-table";
import { AdminShell } from "@/components/admin-shell";
import { Badge } from "@/components/ui/badge";

interface AdminDevotee {
  id: number;
  uuid: string;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  status: "ACTIVE" | "PENDING_REVIEW" | "INACTIVE";
  activeStatus: number;
  _count: { devoteeBookings: number };
}

export default function AdminUsersPage() {
  const [query, setQuery] = useState<DataTableQuery>({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [users, setUsers] = useState<AdminDevotee[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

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
      if (query.search) params.set("search", query.search);

      try {
        const res = await fetch(`/api/admin/users?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setUsers(data.users ?? []);
          setTotal(data.total ?? 0);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setUsers([]);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [query]);

  const columns: DataTableColumn<AdminDevotee>[] = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (user) => (
        <span className="font-body text-[15px] text-secondary font-medium">
          {user.name}
        </span>
      ),
    },
    {
      key: "city",
      label: "City",
      sortable: true,
      render: (user) => (
        <span className="font-body text-[15px] text-on-surface-variant">
          {user.city ?? "Odisha"}
        </span>
      ),
    },
    {
      key: "phone",
      label: "Phone",
      sortable: true,
      render: (user) => (
        <span className="font-body text-[13px] text-on-surface-variant tabular-nums">
          {user.phone ?? "—"}
        </span>
      ),
    },
    {
      key: "bookings",
      label: "Bookings",
      render: (user) => (
        <span className="font-body text-[15px] text-on-surface tabular-nums">
          {user._count.devoteeBookings}
        </span>
      ),
    },
    {
      key: "activeStatus",
      label: "Status",
      render: (user) => (
        <AdminActiveToggle
          model="user"
          uuid={user.uuid}
          activeStatus={user.activeStatus ?? 1}
          onToggled={(next) =>
            setUsers((prev) =>
              prev.map((u) =>
                u.uuid === user.uuid ? { ...u, activeStatus: next } : u
              )
            )
          }
        />
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="flex flex-col gap-1">
        <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
          Devotee Accounts
        </span>
        <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
          User List
        </h1>
      </div>

      <AdminDataTable
        columns={columns}
        data={users}
        total={total}
        page={query.page}
        limit={query.limit}
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        loading={loading}
        searchPlaceholder="Search devotees by name, city, email, or phone..."
        ariaLabel="Devotee accounts list"
        getRowKey={(user) => user.uuid}
        onQueryChange={(next) => setQuery((prev) => ({ ...prev, ...next }))}
        renderMobileCard={(user) => (
          <div className="p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-body text-[15px] text-secondary font-medium">
                  {user.name}
                </p>
                <p className="font-body text-[13px] text-on-surface-variant">
                  {user.city ?? "Odisha"} •{" "}
                  <span className="tabular-nums">{user.phone ?? "—"}</span>
                </p>
              </div>
              <Badge className="rounded-full bg-secondary-container text-on-secondary-container hover:bg-secondary-container font-label text-[12px] font-medium border-0">
                {user.status === "ACTIVE" ? "Active" : user.status}
              </Badge>
            </div>
            <p className="font-body text-[13px] text-on-surface-variant tabular-nums">
              {user._count.devoteeBookings} booking
              {user._count.devoteeBookings === 1 ? "" : "s"}
            </p>
          </div>
        )}
      />
    </AdminShell>
  );
}
