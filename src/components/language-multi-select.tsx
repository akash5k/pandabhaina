"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export interface MasterLanguageOption {
  id: number;
  uuid: string;
  name: string;
}

interface LanguageMultiSelectProps {
  selected: number[];
  onChange: (next: number[]) => void;
}

export function LanguageMultiSelect({
  selected,
  onChange,
}: LanguageMultiSelectProps) {
  const [languages, setLanguages] = useState<MasterLanguageOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch("/api/masters", { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setLanguages(data.languages ?? []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") setLanguages([]);
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  function toggleLanguage(id: number) {
    if (selected.includes(id)) {
      onChange(selected.filter((item) => item !== id));
    } else {
      onChange([...selected, id]);
    }
  }

  if (loading) {
    return (
      <div className="h-16 rounded-lg bg-surface-container-low border border-outline-variant animate-pulse" />
    );
  }

  if (languages.length === 0) {
    return (
      <p className="font-body text-[13px] text-on-surface-variant">
        No language masters configured yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-lg border border-outline-variant bg-surface p-3">
      {languages.map((lang) => {
        const checked = selected.includes(lang.id);
        return (
          <label
            key={lang.uuid}
            className="flex items-center gap-2 p-2 rounded-lg border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low cursor-pointer transition-colors"
          >
            <Checkbox
              checked={checked}
              onCheckedChange={() => toggleLanguage(lang.id)}
            />
            <span className="font-body text-[14px] font-medium text-secondary">
              {lang.name}
            </span>
          </label>
        );
      })}
    </div>
  );
}
