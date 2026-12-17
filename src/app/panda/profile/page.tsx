"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { CeremonyMultiSelect } from "@/components/ceremony-multi-select";
import { ImageUploadField } from "@/components/image-upload-field";
import { LanguageMultiSelect } from "@/components/language-multi-select";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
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

export default function PandaProfileEditorPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Puri");
  const [experienceYears, setExperienceYears] = useState("0");
  const [languageIds, setLanguageIds] = useState<number[]>([]);
  const [serviceIds, setServiceIds] = useState<number[]>([]);
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [locations, setLocations] = useState<string[]>([
    "Puri",
    "Bhubaneswar",
    "Cuttack",
    "Sambalpur",
  ]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/panda/profile").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/masters").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([profileRes, mastersRes]) => {
        if (mastersRes?.locations?.length) {
          setLocations(
            mastersRes.locations.map((l: { name: string }) => l.name)
          );
        }
        if (profileRes?.panda) {
          const p = profileRes.panda;
          setName(p.name ?? "");
          setPhone(p.phone ?? "");
          setCity(p.city ?? "Puri");
          setExperienceYears(String(p.pandaProfile?.experienceYears ?? 0));
          setLanguageIds(p.pandaProfile?.languageIds ?? []);
          setServiceIds(p.pandaProfile?.serviceIds ?? []);
          setBio(p.pandaProfile?.bio ?? "");
          setImageUrl(p.pandaProfile?.imageUrl ?? "");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/panda/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          city,
          experienceYears: Number(experienceYears) || 0,
          languageIds,
          serviceIds,
          bio,
          imageUrl: imageUrl || null,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        toast.error(d.error ?? "Failed to update profile.");
        return;
      }
      toast.success("Profile updated successfully");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1 py-10 md:py-14">
        <div className="max-w-4xl mx-auto px-6 md:px-10 flex flex-col gap-6">
          <Link
            href="/panda/dashboard"
            className="inline-flex items-center gap-2 font-label text-[15px] font-medium text-on-surface-variant hover:text-primary w-fit"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Dashboard
          </Link>

          <div className="flex flex-col gap-1">
            <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
              Self-Service Profile
            </span>
            <h1 className="font-headline text-[28px] md:text-[36px] font-semibold text-secondary">
              Edit Your Pujari Profile
            </h1>
          </div>

          {loading ? (
            <div className="h-64 rounded-xl bg-surface-container-low animate-pulse" />
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-5"
            >
              <ImageUploadField value={imageUrl} onChange={setImageUrl} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-name">Full Name</Label>
                  <Input
                    id="p-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-phone">Phone Number</Label>
                  <Input
                    id="p-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-city">City</Label>
                  <Select value={city} onValueChange={(v) => v && setCity(v)}>
                    <SelectTrigger
                      id="p-city"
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
                  <Label htmlFor="p-exp">Experience (Years)</Label>
                  <Input
                    id="p-exp"
                    type="number"
                    min={0}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>
                    Spoken Languages ({languageIds.length} selected)
                  </Label>
                  <LanguageMultiSelect
                    selected={languageIds}
                    onChange={setLanguageIds}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="p-bio">About &amp; Tradition</Label>
                <Textarea
                  id="p-bio"
                  rows={3}
                  placeholder="Share your Vedic lineage, temple traditions, and experience..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="bg-surface border-outline-variant"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>
                  Puja Services Offered ({serviceIds.length} selected)
                </Label>
                <CeremonyMultiSelect
                  selected={serviceIds}
                  onChange={setServiceIds}
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="rounded-full px-6 py-3 h-auto bg-primary text-on-primary hover:bg-primary-container"
                >
                  {saving ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
