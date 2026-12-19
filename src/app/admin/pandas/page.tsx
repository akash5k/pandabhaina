"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Star,
} from "lucide-react";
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
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type AccountStatus = "ACTIVE" | "PENDING_REVIEW" | "INACTIVE";

interface AdminPanda {
  id: number;
  uuid: string;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  status: AccountStatus;
  activeStatus: number;
  createdAt: string;
  pandaProfile: {
    slug: string;
    experienceYears: number;
    languages: string[];
    services: string[];
    bio: string | null;
    imageUrl: string | null;
    rating: number;
    reviewCount: number;
  } | null;
}

function pandaStatusBadge(status: AccountStatus) {
  if (status === "ACTIVE") {
    return (
      <Badge className="rounded-full bg-secondary-container text-on-secondary-container hover:bg-secondary-container font-label text-[12px] font-medium border-0">
        Verified
      </Badge>
    );
  }
  if (status === "INACTIVE") {
    return (
      <Badge className="rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container font-label text-[12px] font-medium border-0">
        Inactive
      </Badge>
    );
  }
  return (
    <Badge className="rounded-full bg-tertiary-container text-on-tertiary-container hover:bg-tertiary-container font-label text-[12px] font-medium border-0">
      Pending Review
    </Badge>
  );
}

export default function AdminPandasPage() {
  const [city, setCity] = useState("all");
  const [query, setQuery] = useState<DataTableQuery>({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [pandas, setPandas] = useState<AdminPanda[]>([]);
  const [cities, setCities] = useState<string[]>([
    "Puri",
    "Bhubaneswar",
    "Cuttack",
  ]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [selectedPanda, setSelectedPanda] = useState<AdminPanda | null>(null);
  const [approveTarget, setApproveTarget] = useState<{
    uuid: string;
    name: string;
  } | null>(null);

  async function approvePanda(uuid: string, name: string) {
    const res = await fetch(`/api/admin/pandas/${uuid}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ACTIVE" }),
    });
    if (res.ok) {
      toast.success(`${name} verified`);
      setSelectedPanda((prev) =>
        prev && prev.uuid === uuid ? { ...prev, status: "ACTIVE" } : prev
      );
      setRefreshTick((t) => t + 1);
    } else {
      toast.error("Failed to approve Panda");
    }
  }

  useEffect(() => {
    fetch("/api/masters")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.locations?.length) {
          setCities(d.locations.map((l: { name: string }) => l.name));
        }
      })
      .catch(() => {});
  }, []);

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
      if (city !== "all") params.set("city", city);
      if (query.search) params.set("search", query.search);

      try {
        const res = await fetch(`/api/admin/pandas?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setPandas(data.pandas ?? []);
          setTotal(data.total ?? 0);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setPandas([]);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [city, query, refreshTick]);

  const columns: DataTableColumn<AdminPanda>[] = [
    {
      key: "name",
      label: "Pujari",
      sortable: true,
      render: (panda) => (
        <div className="flex items-center gap-3">
          <img
            src={panda.pandaProfile?.imageUrl || "/images/panda-avatar-placeholder.svg"}
            alt={panda.name}
            className="w-10 h-10 rounded-full object-cover border border-outline-variant shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-body text-[15px] text-secondary font-medium">
              {panda.name}
            </span>
            <span className="font-body text-[13px] text-on-surface-variant">
              {(panda.pandaProfile?.languages ?? ["Odia"])
                .slice(0, 2)
                .join(", ")}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "city",
      label: "City",
      sortable: true,
      render: (panda) => (
        <span className="font-body text-[15px] text-on-surface-variant">
          {panda.city ?? "Odisha"}
        </span>
      ),
    },
    {
      key: "services",
      label: "Specialties",
      render: (panda) => (
        <span className="font-body text-[13px] text-on-surface-variant">
          {(panda.pandaProfile?.services ?? []).slice(0, 2).join(", ")}
        </span>
      ),
    },
    {
      key: "status",
      label: "Verification",
      sortable: true,
      render: (panda) => pandaStatusBadge(panda.status),
    },
    {
      key: "activeStatus",
      label: "Status",
      render: (panda) => (
        <AdminActiveToggle
          model="user"
          uuid={panda.uuid}
          activeStatus={panda.activeStatus ?? 1}
          onToggled={(next) =>
            setPandas((prev) =>
              prev.map((p) =>
                p.uuid === panda.uuid ? { ...p, activeStatus: next } : p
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
      render: (panda) => (
        <div className="flex items-center justify-end gap-2">
          {panda.status === "PENDING_REVIEW" ? (
            <Button
              size="sm"
              onClick={() => setApproveTarget({ uuid: panda.uuid, name: panda.name })}
              className="rounded-full bg-primary text-on-primary hover:bg-primary-container h-7 px-3 text-[12px]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
              Approve
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSelectedPanda(panda)}
            className="h-7 px-2.5 rounded-full text-secondary hover:bg-surface-container font-label text-[13px]"
          >
            <Eye className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
            View
          </Button>
          <Link
            href={`/admin/pandas/form?uuid=${panda.uuid}`}
            className="inline-flex items-center gap-1 font-label text-[15px] font-medium text-primary hover:underline"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit</span>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
            Directory Management
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
            Pandas / Pujaris
          </h1>
        </div>
        <Link
          href="/admin/pandas/form"
          className={cn(
            buttonVariants(),
            "w-fit rounded-full px-6 py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
          )}
        >
          <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
          Add Panda
        </Link>
      </div>

      <AdminDataTable
        columns={columns}
        data={pandas}
        total={total}
        page={query.page}
        limit={query.limit}
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        loading={loading}
        searchPlaceholder="Search by name, city, email, or phone..."
        ariaLabel="Registered Pandas list"
        getRowKey={(panda) => panda.uuid}
        onQueryChange={(next) => setQuery((prev) => ({ ...prev, ...next }))}
        toolbarExtra={
          <Select
            value={city}
            onValueChange={(v) => {
              if (v) {
                setCity(v);
                setQuery((prev) => ({ ...prev, page: 1 }));
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by City"
              className="w-full sm:w-44 bg-surface border-outline-variant"
            >
              <SelectValue placeholder="All Odisha Cities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Odisha Cities</SelectItem>
              {cities.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        renderMobileCard={(panda) => (
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={
                    panda.pandaProfile?.imageUrl || "/images/panda-avatar-placeholder.svg"
                  }
                  alt={panda.name}
                  className="w-10 h-10 rounded-full object-cover border border-outline-variant shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-body text-[15px] text-secondary font-medium truncate">
                    {panda.name}
                  </p>
                  <p className="font-body text-[13px] text-on-surface-variant truncate">
                    {panda.city ?? "Odisha"} •{" "}
                    {(panda.pandaProfile?.languages ?? ["Odia"])
                      .slice(0, 2)
                      .join(", ")}
                  </p>
                </div>
              </div>
              {pandaStatusBadge(panda.status)}
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <p className="font-body text-[13px] text-on-surface-variant truncate">
                {(panda.pandaProfile?.services ?? []).slice(0, 2).join(", ")}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                {panda.status === "PENDING_REVIEW" ? (
                  <Button
                    size="sm"
                    onClick={() => setApproveTarget({ uuid: panda.uuid, name: panda.name })}
                    className="rounded-full bg-primary text-on-primary h-7 px-2.5 text-[12px]"
                  >
                    Approve
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedPanda(panda)}
                  className="h-7 px-2 rounded-full text-secondary hover:bg-surface-container font-label text-[13px]"
                >
                  <Eye className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                  View
                </Button>
                <Link
                  href={`/admin/pandas/form?uuid=${panda.uuid}`}
                  className="inline-flex items-center gap-1 font-label text-[14px] font-medium text-primary hover:underline"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      />

      <Sheet
        open={Boolean(selectedPanda)}
        onOpenChange={(open) => {
          if (!open) setSelectedPanda(null);
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-lg overflow-y-auto bg-surface border-l border-outline-variant p-0"
        >
          {selectedPanda ? (
            <div className="flex flex-col min-h-full">
              <SheetHeader className="p-6 pb-4 border-b border-outline-variant">
                <div className="flex items-start gap-4 pr-8">
                  <img
                    src={
                      selectedPanda.pandaProfile?.imageUrl ||
                      "/images/panda-avatar-placeholder.svg"
                    }
                    alt={selectedPanda.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-outline-variant shrink-0"
                  />
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <SheetTitle className="font-headline text-[22px] leading-[28px] font-semibold text-secondary truncate">
                      {selectedPanda.name}
                    </SheetTitle>
                    <SheetDescription className="sr-only">
                      Full profile details for {selectedPanda.name}
                    </SheetDescription>
                    <div className="flex flex-wrap items-center gap-2">
                      {pandaStatusBadge(selectedPanda.status)}
                      {selectedPanda.pandaProfile ? (
                        <span className="inline-flex items-center gap-1 font-label text-[12px] text-secondary bg-surface-container-low px-2.5 py-0.5 rounded-full border border-outline-variant">
                          <Star
                            className="w-3 h-3 fill-primary text-primary"
                            aria-hidden="true"
                          />
                          {selectedPanda.pandaProfile.rating.toFixed(1)} (
                          {selectedPanda.pandaProfile.reviewCount} reviews)
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </SheetHeader>

              <div className="flex-1 p-6 flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-surface-container-low border border-outline-variant rounded-xl p-4">
                  <div className="flex items-center gap-2.5 text-[14px] text-secondary min-w-0">
                    <Mail
                      className="w-4 h-4 text-primary shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{selectedPanda.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[14px] text-secondary">
                    <Phone
                      className="w-4 h-4 text-primary shrink-0"
                      aria-hidden="true"
                    />
                    <span>{selectedPanda.phone ?? "—"}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[14px] text-secondary">
                    <MapPin
                      className="w-4 h-4 text-primary shrink-0"
                      aria-hidden="true"
                    />
                    <span>{selectedPanda.city ?? "Odisha"}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[14px] text-on-surface-variant">
                    <span className="font-label text-[12px] uppercase tracking-wider text-primary font-semibold">
                      Exp:
                    </span>
                    <span className="text-secondary font-medium">
                      {selectedPanda.pandaProfile?.experienceYears ?? 0} yrs
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] uppercase tracking-[1px] font-semibold text-primary">
                    Languages
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedPanda.pandaProfile?.languages ?? ["Odia"]).map(
                      (lang) => (
                        <Badge
                          key={lang}
                          variant="secondary"
                          className="rounded-full bg-surface-container text-secondary font-label text-[12px] border-0"
                        >
                          {lang}
                        </Badge>
                      )
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] uppercase tracking-[1px] font-semibold text-primary">
                    Ceremonies &amp; Specialties
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedPanda.pandaProfile?.services ?? []).length ? (
                      selectedPanda.pandaProfile!.services.map((srv) => (
                        <Badge
                          key={srv}
                          className="rounded-full bg-secondary-container text-on-secondary-container font-label text-[12px] border-0"
                        >
                          {srv}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-[13px] text-on-surface-variant">
                        No ceremonies listed.
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] uppercase tracking-[1px] font-semibold text-primary">
                    Bio / Lineage
                  </span>
                  <p className="font-body text-[14px] leading-[22px] text-on-surface-variant whitespace-pre-line bg-surface-container-low border border-outline-variant rounded-xl p-3.5">
                    {selectedPanda.pandaProfile?.bio?.trim() ||
                      "No bio provided yet."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[12px] text-on-surface-variant pt-1 border-t border-outline-variant">
                  <div>
                    <span className="block font-label uppercase tracking-wider text-[11px]">
                      Joined
                    </span>
                    <span className="text-secondary font-medium">
                      {new Date(selectedPanda.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </span>
                  </div>
                  {selectedPanda.pandaProfile?.slug ? (
                    <div>
                      <span className="block font-label uppercase tracking-wider text-[11px]">
                        Slug
                      </span>
                      <span className="text-secondary font-mono truncate block">
                        {selectedPanda.pandaProfile.slug}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>

              <SheetFooter className="p-6 pt-4 border-t border-outline-variant flex-row flex-wrap items-center justify-end gap-2">
                {selectedPanda.status === "PENDING_REVIEW" ? (
                  <Button
                    type="button"
                    onClick={() =>
                      setApproveTarget({
                        uuid: selectedPanda.uuid,
                        name: selectedPanda.name,
                      })
                    }
                    className="rounded-full bg-primary text-on-primary hover:bg-primary-container font-label text-[13px]"
                  >
                    <CheckCircle2
                      className="w-4 h-4 mr-1.5"
                      aria-hidden="true"
                    />
                    Approve
                  </Button>
                ) : null}
                {selectedPanda.pandaProfile?.slug ? (
                  <Link
                    href={`/pandas/${selectedPanda.pandaProfile.slug}`}
                    target="_blank"
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "rounded-full border-outline-variant font-label text-[13px]"
                    )}
                  >
                    <ExternalLink
                      className="w-3.5 h-3.5 mr-1.5"
                      aria-hidden="true"
                    />
                    Public Profile
                  </Link>
                ) : null}
                <Link
                  href={`/admin/pandas/form?uuid=${selectedPanda.uuid}`}
                  className={cn(
                    buttonVariants(),
                    "rounded-full bg-secondary text-on-secondary hover:bg-secondary/90 font-label text-[13px]"
                  )}
                >
                  <Pencil className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                  Edit Panda
                </Link>
              </SheetFooter>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      <ConfirmActionDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null);
        }}
        title="Approve Panda?"
        description={
          approveTarget
            ? `Verify and publish ${approveTarget.name} on the public Panda Bhaina directory?`
            : ""
        }
        confirmLabel="Approve"
        onConfirm={async () => {
          if (approveTarget) {
            await approvePanda(approveTarget.uuid, approveTarget.name);
          }
        }}
      />
    </AdminShell>
  );
}
