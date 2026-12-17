"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin-shell";
import { CeremonyMultiSelect } from "@/components/ceremony-multi-select";
import { ImageUploadField } from "@/components/image-upload-field";
import { LanguageMultiSelect } from "@/components/language-multi-select";
import { FadeInUp } from "@/components/motion-primitives";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type AccountStatus = "ACTIVE" | "PENDING_REVIEW" | "INACTIVE";

function PandaFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editUuid = searchParams.get("uuid");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Puri");
  const [experience, setExperience] = useState("0");
  const [status, setStatus] = useState<AccountStatus>("ACTIVE");
  const [languageIds, setLanguageIds] = useState<number[]>([]);
  const [serviceIds, setServiceIds] = useState<number[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [locations, setLocations] = useState<string[]>([
    "Puri",
    "Bhubaneswar",
    "Cuttack",
    "Sambalpur",
  ]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/masters")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.locations?.length) {
          setLocations(d.locations.map((l: { name: string }) => l.name));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!editUuid) return;
    async function loadExisting() {
      const res = await fetch(`/api/admin/pandas/${editUuid}`);
      if (res.ok) {
        const { panda } = await res.json();
        setName(panda.name ?? "");
        setPhone(panda.phone ?? "");
        setCity(panda.city ?? "Puri");
        setStatus(panda.status ?? "ACTIVE");
        setExperience(String(panda.pandaProfile?.experienceYears ?? 0));
        setLanguageIds(panda.pandaProfile?.languageIds ?? []);
        setServiceIds(panda.pandaProfile?.serviceIds ?? []);
        setImageUrl(panda.pandaProfile?.imageUrl ?? "");
      }
    }
    loadExisting();
  }, [editUuid]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    try {
      const url = editUuid
        ? `/api/admin/pandas/${editUuid}`
        : "/api/admin/pandas";
      const method = editUuid ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          city,
          experienceYears: Number(experience) || 0,
          status,
          languageIds,
          serviceIds,
          imageUrl: imageUrl || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save Panda profile.");
        setSaving(false);
        return;
      }

      toast.success(
        editUuid ? "Panda profile updated" : "Panda profile created",
        { description: `${name} (${city})` }
      );
      router.push("/admin/pandas");
      router.refresh();
    } catch {
      toast.error("Unable to save Panda profile.");
      setSaving(false);
    }
  }

  return (
    <AdminShell>
      <div>
        <Link
          href="/admin/pandas"
          className="inline-flex items-center gap-2 font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Pandas list</span>
        </Link>
      </div>

      <div className="flex flex-col gap-1">
        <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
          Pujari Profile Editor
        </span>
        <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
          {editUuid ? `Edit ${name || "Panda"}` : "Add New Panda"}
        </h1>
      </div>

      <FadeInUp>
        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="f-name"
                className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
              >
                Full Name
              </Label>
              <Input
                id="f-name"
                type="text"
                required
                placeholder="e.g., Pandit Raghunath Mishra"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="f-phone"
                className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
              >
                Phone Number
              </Label>
              <Input
                id="f-phone"
                type="tel"
                required
                placeholder="+91 94370 12345"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="f-city"
                className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
              >
                City in Odisha
              </Label>
              <Select value={city} onValueChange={(v) => v && setCity(v)}>
                <SelectTrigger
                  id="f-city"
                  className="w-full bg-surface border-outline-variant"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((loc) => (
                    <SelectItem key={loc} value={loc}>
                      {loc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="f-exp"
                className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
              >
                Years of Experience
              </Label>
              <Input
                id="f-exp"
                type="number"
                min={0}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="f-status"
                className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
              >
                Verification Status
              </Label>
              <Select
                value={status}
                onValueChange={(val) => val && setStatus(val as AccountStatus)}
              >
                <SelectTrigger
                  id="f-status"
                  className="w-full bg-surface border-outline-variant"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Verified</SelectItem>
                  <SelectItem value="PENDING_REVIEW">Pending Review</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant">
              Spoken Languages ({languageIds.length} selected)
            </Label>
            <LanguageMultiSelect
              selected={languageIds}
              onChange={setLanguageIds}
            />
          </div>

          <ImageUploadField value={imageUrl} onChange={setImageUrl} />

          <div className="flex flex-col gap-1.5">
            <Label className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant">
              Puja Services Offered ({serviceIds.length} selected)
            </Label>
            <CeremonyMultiSelect
              selected={serviceIds}
              onChange={setServiceIds}
            />
          </div>

          <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-end gap-4">
            <Link
              href="/admin/pandas"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "rounded-full px-6 py-3 h-auto bg-surface-container-lowest text-secondary border-outline-variant hover:bg-surface-container-low hover:border-secondary font-label text-[15px] font-medium"
              )}
            >
              Cancel
            </Link>

            <Button
              type="submit"
              disabled={saving}
              className="rounded-full px-6 py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
            >
              {saving ? "Saving..." : "Save Panda Profile"}
            </Button>
          </div>
        </form>
      </FadeInUp>
    </AdminShell>
  );
}

export default function AdminPandaFormPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <PandaFormContent />
    </Suspense>
  );
}
