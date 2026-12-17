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
import { Textarea } from "@/components/ui/textarea";

interface CategoryItem {
  id: number;
  uuid: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  activeStatus: number;
  _count?: { ceremonies: number };
}

export default function AdminCeremonyCategoriesPage() {
  const [query, setQuery] = useState<DataTableQuery>({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "displayOrder",
    sortOrder: "asc",
  });
  const [items, setItems] = useState<CategoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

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
          `/api/admin/masters/categories?${params.toString()}`,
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
    setDescription("");
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEdit(item: CategoryItem) {
    setEditing(item);
    setName(item.name);
    setDescription(item.description ?? "");
    setIsActive(item.isActive);
    setDialogOpen(true);
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/masters/categories/${editing.uuid}`
        : "/api/admin/masters/categories";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save category.");
        return;
      }
      toast.success(editing ? "Category updated" : "Category added");
      setDialogOpen(false);
      setRefreshTick((t) => t + 1);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(uuid: string) {
    const res = await fetch(`/api/admin/masters/categories/${uuid}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Category removed");
      setRefreshTick((t) => t + 1);
    } else {
      toast.error("Failed to remove category");
    }
  }

  async function handleReorder(reordered: CategoryItem[]) {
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
        type: "categories",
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

  const columns: DataTableColumn<CategoryItem>[] = [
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
      label: "Category",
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
      key: "description",
      label: "Description",
      render: (item) => (
        <span className="font-body text-[13px] text-on-surface-variant">
          {item.description ?? "—"}
        </span>
      ),
    },
    {
      key: "ceremonies",
      label: "Ceremonies",
      render: (item) => (
        <span className="font-body text-[14px] text-on-surface tabular-nums">
          {item._count?.ceremonies ?? 0}
        </span>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      sortable: true,
      render: (item) => (
        <AdminActiveToggle
          model="ceremonyCategoryMaster"
          uuid={item.uuid}
          activeStatus={item.activeStatus ?? (item.isActive ? 1 : 0)}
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
            Ceremony Categories
          </h1>
        </div>
        <Button
          onClick={openCreate}
          className="w-fit rounded-full px-6 py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
        >
          <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
          Add Category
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
        searchPlaceholder="Search ceremony categories..."
        ariaLabel="Ceremony category masters list"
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
                <p className="font-body text-[13px] text-on-surface-variant">
                  {item._count?.ceremonies ?? 0} ceremonies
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
              {editing ? "Edit Ceremony Category" : "Add Ceremony Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cat-name">Category Name</Label>
              <Input
                id="cat-name"
                required
                placeholder="e.g., Griha & Vastu Pujas"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={2}
                placeholder="Optional short notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-surface border-outline-variant"
              />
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
        title="Delete Category?"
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
