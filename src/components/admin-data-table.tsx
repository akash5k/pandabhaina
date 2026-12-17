"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type SortOrder = "asc" | "desc";

export interface DataTableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

export interface DataTableQuery {
  page: number;
  limit: number;
  search: string;
  sortBy: string;
  sortOrder: SortOrder;
}

interface AdminDataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  total: number;
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: SortOrder;
  loading?: boolean;
  searchPlaceholder?: string;
  ariaLabel: string;
  getRowKey: (row: T) => string | number;
  renderMobileCard: (row: T) => ReactNode;
  toolbarExtra?: ReactNode;
  onQueryChange: (next: Partial<DataTableQuery>) => void;
  onReorder?: (reorderedRows: T[]) => void;
}

export function AdminDataTable<T>({
  columns,
  data,
  total,
  page,
  limit,
  sortBy,
  sortOrder,
  loading = false,
  searchPlaceholder = "Search...",
  ariaLabel,
  getRowKey,
  renderMobileCard,
  toolbarExtra,
  onQueryChange,
  onReorder,
}: AdminDataTableProps<T>) {
  const [searchInput, setSearchInput] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  function commitReorder(fromIndex: number, toIndex: number) {
    if (!onReorder || fromIndex === toIndex) return;
    const next = [...data];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onReorder(next);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      onQueryChange({ search: searchInput.trim(), page: 1 });
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1;
  const endEntry = Math.min(total, page * limit);

  function handleSort(colKey: string) {
    if (sortBy === colKey) {
      onQueryChange({
        sortOrder: sortOrder === "asc" ? "desc" : "asc",
        page: 1,
      });
    } else {
      onQueryChange({ sortBy: colKey, sortOrder: "asc", page: 1 });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar: Search, Page Size, and Optional Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 bg-surface border-outline-variant"
            />
          </div>
          {toolbarExtra}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-body text-[13px] text-on-surface-variant">
            Rows per page
          </span>
          <Select
            value={String(limit)}
            onValueChange={(v) => {
              if (v) onQueryChange({ limit: Number(v), page: 1 });
            }}
          >
            <SelectTrigger
              aria-label="Rows per page"
              className="w-20 bg-surface border-outline-variant"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table / Mobile Cards Container */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        {/* Mobile Stacked Cards */}
        <div className="md:hidden divide-y divide-outline-variant">
          {loading ? (
            <div className="p-6 text-center font-body text-[14px] text-on-surface-variant">
              Loading records...
            </div>
          ) : data.length === 0 ? (
            <div className="p-6 text-center font-body text-[14px] text-on-surface-variant">
              No matching records found.
            </div>
          ) : (
            data.map((row, idx) => (
              <div key={getRowKey(row)} className="relative">
                {renderMobileCard(row)}
                {onReorder ? (
                  <div className="px-4 pb-3 flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={idx === 0}
                      onClick={() => commitReorder(idx, idx - 1)}
                      className="h-7 px-2.5 text-[12px] rounded-full border-outline-variant"
                    >
                      Move Up
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={idx === data.length - 1}
                      onClick={() => commitReorder(idx, idx + 1)}
                      className="h-7 px-2.5 text-[12px] rounded-full border-outline-variant"
                    >
                      Move Down
                    </Button>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div
          tabIndex={0}
          role="region"
          aria-label={ariaLabel}
          className="hidden md:block overflow-x-auto"
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-surface-container-low border-b border-outline-variant hover:bg-surface-container-low">
                {onReorder ? (
                  <TableHead className="w-10 px-3 py-3 font-label text-[12px] uppercase text-on-surface-variant">
                    <span className="sr-only">Reorder</span>
                  </TableHead>
                ) : null}
                {columns.map((col) => {
                  const isSorted = sortBy === col.key;
                  return (
                    <TableHead
                      key={col.key}
                      aria-sort={
                        col.sortable
                          ? isSorted
                            ? sortOrder === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                          : undefined
                      }
                      className={cn(
                        "px-6 py-3 font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant",
                        col.align === "right" && "text-right"
                      )}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className={cn(
                            "inline-flex items-center gap-1.5 hover:text-primary transition-colors uppercase",
                            col.align === "right" && "flex-row-reverse"
                          )}
                        >
                          <span>{col.label}</span>
                          {isSorted ? (
                            sortOrder === "asc" ? (
                              <ArrowUp
                                className="w-3.5 h-3.5 text-primary"
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowDown
                                className="w-3.5 h-3.5 text-primary"
                                aria-hidden="true"
                              />
                            )
                          ) : (
                            <ArrowUpDown
                              className="w-3.5 h-3.5 opacity-45"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      ) : (
                        col.label
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + (onReorder ? 1 : 0)}
                    className="px-6 py-8 text-center font-body text-[14px] text-on-surface-variant"
                  >
                    Loading records...
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + (onReorder ? 1 : 0)}
                    className="px-6 py-8 text-center font-body text-[14px] text-on-surface-variant"
                  >
                    No matching records found.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, idx) => (
                  <TableRow
                    key={getRowKey(row)}
                    draggable={Boolean(onReorder)}
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => {
                      if (!onReorder) return;
                      e.preventDefault();
                      setDragOverIndex(idx);
                    }}
                    onDrop={() => {
                      if (dragIndex !== null) {
                        commitReorder(dragIndex, idx);
                      }
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={cn(
                      "hover:bg-surface-container-low/50 border-outline-variant transition-colors",
                      onReorder && "cursor-grab active:cursor-grabbing",
                      dragIndex === idx && "opacity-50",
                      dragOverIndex === idx &&
                        dragIndex !== idx &&
                        "bg-primary/5 border-t-2 border-t-primary"
                    )}
                  >
                    {onReorder ? (
                      <TableCell className="w-10 px-3 py-4 text-on-surface-variant">
                        <GripVertical
                          className="w-4 h-4 mx-auto"
                          aria-hidden="true"
                        />
                      </TableCell>
                    ) : null}
                    {columns.map((col) => (
                      <TableCell
                        key={col.key}
                        className={cn(
                          "px-6 py-4",
                          col.align === "right" && "text-right"
                        )}
                      >
                        {col.render(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-outline-variant bg-surface-container-low/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="font-body text-[13px] text-on-surface-variant tabular-nums">
            Showing {startEntry} to {endEntry} of {total} entries
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => onQueryChange({ page: page - 1 })}
              className="rounded-full border-outline-variant"
            >
              <ChevronLeft className="w-4 h-4 mr-1" aria-hidden="true" />
              Prev
            </Button>

            <span className="px-3 font-label text-[13px] text-secondary tabular-nums">
              Page {page} of {totalPages}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => onQueryChange({ page: page + 1 })}
              className="rounded-full border-outline-variant"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
