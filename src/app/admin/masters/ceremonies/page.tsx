"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface CategoryOption {
  uuid: string;
  name: string;
}

interface CeremonyItem {
  id: number;
  uuid: string;
  name: string;
  slug: string;
  description: string | null;
  samagriList: string[];
  suggestedDakshina: number | null;
  displayOrder: number;
  isActive: boolean;
  category: CategoryOption | null;
}

export default function AdminCeremoniesPage() {
  const [query, setQuery] = useState<DataTableQuery>({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "displayOrder",
    sortOrder: "asc",
  });
  const [items, setItems] = useState<CeremonyItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CeremonyItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CeremonyItem | null>(null);
  const [name, setName] = useState("");
  const [categoryUuid, setCategoryUuid] = useState("");
  const [description, setDescription] = useState("");
  const [suggestedDakshina, setSuggestedDakshina] = useState("");
  const [samagriText, setSamagriText] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  useEffect(() => {
    fetch("/api/masters")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.categories) setCategories(d.categories);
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
      if (query.search) params.set("search", query.search);

      try {
        const res = await fetch(
          `/api/admin/masters/ceremonies?${params.toString()}`,
          { signal: controller.signal }
        );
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
  }, [query, refreshTick]);

  function openCreate() {
    setEditing(null);
    setName("");
    setCategoryUuid(categories[0]?.uuid ?? "");
    setDescription("");
    setSuggestedDakshina("");
    setSamagriText("");
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEdit(item: CeremonyItem) {
    setEditing(item);
    setName(item.name);
    setCategoryUuid(item.category?.uuid ?? "");
    setDescription(item.description ?? "");
    setSuggestedDakshina(
      item.suggestedDakshina ? String(item.suggestedDakshina) : ""
    );
    setSamagriText((item.samagriList ?? []).join(", "));
    setIsActive(item.isActive);
    setDialogOpen(true);
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/masters/ceremonies/${editing.uuid}`
        : "/api/admin/masters/ceremonies";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          categoryUuid: categoryUuid || null,
          description,
          suggestedDakshina: suggestedDakshina
            ? Number(suggestedDakshina)
            : null,
          samagriList: samagriText,
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save ceremony.");
        return;
      }
      toast.success(editing ? "Ceremony updated" : "Ceremony added");
      setDialogOpen(false);
      setRefreshTick((t) => t + 1);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(uuid: string) {
    const res = await fetch(`/api/admin/masters/ceremonies/${uuid}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Ceremony removed");
      setRefreshTick((t) => t + 1);
    } else {
      toast.error("Failed to remove ceremony");
    }
  }

  async function handleReorder(reordered: CeremonyItem[]) {
    const offset = (query.page - 1) * query.limit;
    const updated = reordered.map((item, idx) => ({
      ...item,
      displayOrder: offset + idx + 1,
    }));
    setItems(updated);

    const res = await fetch("/api/admin/masters/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "ceremonies",
        orderedUuids: updated.map((i) => i.uuid),
        offset,
      }),
    });
    if (res.ok) {
      toast.success("Display order updated");
    } else {
      toast.error("Failed to save display order");
      setRefreshTick((t) => t + 1);
    }
  }

  const columns: DataTableColumn<CeremonyItem>[] = [
    {
      key: "displayOrder",
      label: "Order",
      sortable: true,
      render: (item) => (
        <span className="font-mono text-[13px] text-on-surface-variant tabular-nums">
          #{item.displayOrder}
        </span>
      ),
    },
    {
      key: "name",
      label: "Ceremony",
      sortable: true,
      render: (item) => (
        <div className="flex flex-col">
          <span className="font-body text-[15px] text-secondary font-medium">
            {item.name}
          </span>
          <span className="font-mono text-[12px] text-on-surface-variant">
            {item.slug}
          </span>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (item) => (
        <span className="font-body text-[13px] text-secondary">
          {item.category?.name ?? "Uncategorized"}
        </span>
      ),
    },
    {
      key: "description",
      label: "Dakshina / Samagri",
      render: (item) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-body text-[13px] font-medium text-secondary tabular-nums">
            {item.suggestedDakshina ? `₹${item.suggestedDakshina}` : "—"}
          </span>
          <span className="font-body text-[12px] text-on-surface-variant truncate max-w-[220px]">
            {item.samagriList?.length
              ? item.samagriList.join(", ")
              : item.description ?? "—"}
          </span>
        </div>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      sortable: true,
      render: (item) => (
        <AdminActiveToggle
          model="ceremonyMaster"
          uuid={item.uuid}
          activeStatus={(item as unknown as { activeStatus?: number }).activeStatus ?? (item.isActive ? 1 : 0)}
          onToggled={(next) =>
            setItems((prev) =>
              prev.map((i) =>
                i.uuid === item.uuid
                  ? { ...i, activeStatus: next, isActive: next === 1 }
                  : i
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
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => openEdit(item)}
            className="text-primary hover:bg-primary/10 h-8 px-2.5"
          >
            <Pencil className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
            Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleteTarget(item)}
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
            Masters
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
            Ceremonies
          </h1>
        </div>
        <Button
          onClick={openCreate}
          className="w-fit rounded-full px-6 py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
        >
          <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
          Add Ceremony
        </Button>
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
        searchPlaceholder="Search ceremonies..."
        ariaLabel="Ceremony masters list"
        getRowKey={(item) => item.uuid}
        onQueryChange={(next) => setQuery((prev) => ({ ...prev, ...next }))}
        onReorder={handleReorder}
        renderMobileCard={(item) => (
          <div className="p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-body text-[15px] text-secondary font-medium">
                  {item.name}
                </p>
                <p className="font-mono text-[12px] text-on-surface-variant">
                  {item.slug}
                </p>
              </div>
              <Badge
                className={
                  item.isActive
                    ? "rounded-full bg-secondary-container text-on-secondary-container border-0"
                    : "rounded-full bg-surface-container text-on-surface-variant border-0"
                }
              >
                {item.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setDeleteTarget(item)}
                className="text-destructive"
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-surface-container-lowest border-outline-variant">
          <DialogHeader>
            <DialogTitle className="font-headline text-secondary">
              {editing ? "Edit Ceremony" : "Add Ceremony"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="c-cat">Category</Label>
              <Select
                value={categoryUuid}
                onValueChange={(v) => v && setCategoryUuid(v)}
              >
                <SelectTrigger
                  id="c-cat"
                  className="w-full bg-surface border-outline-variant"
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.uuid} value={cat.uuid}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="c-name">Ceremony Name</Label>
              <Input
                id="c-name"
                required
                placeholder="e.g., Satyanarayana Puja"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="c-desc">Description</Label>
              <Textarea
                id="c-desc"
                rows={2}
                placeholder="Optional short notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="c-dakshina">Suggested Dakshina (₹)</Label>
                <Input
                  id="c-dakshina"
                  type="number"
                  min={0}
                  placeholder="e.g., 1500"
                  value={suggestedDakshina}
                  onChange={(e) => setSuggestedDakshina(e.target.value)}
                  className="bg-surface border-outline-variant"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="c-samagri">Samagri Items (comma-separated)</Label>
                <Input
                  id="c-samagri"
                  placeholder="Kalasha, Tulsi, Ghee..."
                  value={samagriText}
                  onChange={(e) => setSamagriText(e.target.value)}
                  className="bg-surface border-outline-variant"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={isActive}
                onCheckedChange={(v) => setIsActive(Boolean(v))}
              />
              <span className="font-body text-[14px] text-secondary">
                Active (visible in dropdowns)
              </span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="rounded-full bg-primary text-on-primary"
              >
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Ceremony?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={async () => {
          if (deleteTarget) {
            await handleDelete(deleteTarget.uuid);
          }
        }}
      />
    </AdminShell>
  );
}
