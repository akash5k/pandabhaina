"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export interface MasterCategoryGroup {
  id: number;
  uuid: string;
  name: string;
  description: string | null;
  ceremonies: {
    id: number;
    uuid: string;
    name: string;
    description: string | null;
  }[];
}

interface CeremonyMultiSelectProps {
  selected: number[];
  onChange: (next: number[]) => void;
}

export function CeremonyMultiSelect({
  selected,
  onChange,
}: CeremonyMultiSelectProps) {
  const [categories, setCategories] = useState<MasterCategoryGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch("/api/masters", { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories ?? []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") setCategories([]);
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  function toggleService(id: number) {
    if (selected.includes(id)) {
      onChange(selected.filter((item) => item !== id));
    } else {
      onChange([...selected, id]);
    }
  }

  if (loading) {
    return (
      <div className="h-32 rounded-lg bg-surface-container-low border border-outline-variant animate-pulse" />
    );
  }

  if (categories.length === 0) {
    return (
      <p className="font-body text-[13px] text-on-surface-variant">
        No ceremony masters configured yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4 max-h-80 overflow-y-auto rounded-lg border border-outline-variant bg-surface p-4">
      {categories.map((cat) => {
        if (!cat.ceremonies.length) return null;
        return (
          <div key={cat.uuid} className="flex flex-col gap-2">
            <div className="border-b border-outline-variant pb-1">
              <p className="font-label text-[12px] tracking-[1px] uppercase font-semibold text-primary">
                {cat.name}
              </p>
              {cat.description ? (
                <p className="font-body text-[12px] text-on-surface-variant">
                  {cat.description}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {cat.ceremonies.map((ceremony) => {
                const checked = selected.includes(ceremony.id);
                return (
                  <label
                    key={ceremony.uuid}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low cursor-pointer transition-colors"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleService(ceremony.id)}
                      className="mt-0.5"
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="font-body text-[14px] font-medium text-secondary leading-tight">
                        {ceremony.name}
                      </span>
                      {ceremony.description ? (
                        <span className="font-body text-[12px] text-on-surface-variant line-clamp-2">
                          {ceremony.description}
                        </span>
                      ) : null}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
