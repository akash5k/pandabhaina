"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { GsapRevealSection } from "@/components/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const DEFAULT_CEREMONIES = [
  "Satyanarayana Puja",
  "Griha Pravesh",
  "Rudrabhishekam",
  "Vivaha Samskara",
];
const DEFAULT_CITIES = ["Bhubaneswar", "Puri", "Cuttack"];
const LANGUAGES = ["Odia", "Sanskrit", "Hindi"];

interface ApiPanda {
  id: number;
  uuid: string;
  name: string;
  city: string | null;
  status: string;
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

interface MasterCategory {
  uuid: string;
  name: string;
  ceremonies: { name: string }[];
}

export default function FindAPandaPage() {
  const [category, setCategory] = useState("all");
  const [ceremony, setCeremony] = useState("all");
  const [city, setCity] = useState("all");
  const [language, setLanguage] = useState("all");
  const [categories, setCategories] = useState<MasterCategory[]>([]);
  const [ceremonyOptions, setCeremonyOptions] = useState<string[]>(DEFAULT_CEREMONIES);
  const [cityOptions, setCityOptions] = useState<string[]>(DEFAULT_CITIES);
  const [languageOptions, setLanguageOptions] = useState<string[]>(LANGUAGES);
  const [pandas, setPandas] = useState<ApiPanda[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function loadMasters() {
      try {
        const res = await fetch("/api/masters", { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          if (data.categories?.length) {
            setCategories(data.categories);
          }
          if (data.ceremonies?.length) {
            setCeremonyOptions(
              data.ceremonies.map((c: { name: string }) => c.name)
            );
          }
          if (data.locations?.length) {
            setCityOptions(
              data.locations.map((l: { name: string }) => l.name)
            );
          }
          if (data.languages?.length) {
            setLanguageOptions(
              data.languages.map((l: { name: string }) => l.name)
            );
          }
        }
      } catch {
        // Keep defaults
      }
    }
    loadMasters();
    return () => controller.abort();
  }, []);

  const visibleCeremonyOptions =
    category === "all"
      ? ceremonyOptions
      : categories
          .find((c) => c.uuid === category)
          ?.ceremonies.map((cer) => cer.name) ?? ceremonyOptions;

  useEffect(() => {
    const controller = new AbortController();
    async function loadPandas() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== "all") params.set("category", category);
        if (ceremony !== "all") params.set("ceremony", ceremony);
        if (city !== "all") params.set("city", city);
        if (language !== "all") params.set("language", language);

        const res = await fetch(`/api/pandas?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setPandas(data.pandas ?? []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setPandas([]);
        }
      } finally {
        setLoading(false);
      }
    }
    loadPandas();
    return () => controller.abort();
  }, [category, ceremony, city, language]);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1">
        {/* Page Header & Filter Bar */}
        <section className="bg-surface-container-low border-b border-outline-variant py-12 md:py-14">
          <GsapRevealSection
            immediate
            className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-6"
          >
            <div className="max-w-2xl flex flex-col items-start gap-2.5">
              <Badge
                variant="outline"
                role="status"
                className="gsap-reveal inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full bg-primary"
                  aria-hidden="true"
                />
                Odisha Discovery Preview
              </Badge>

              <h1 className="gsap-reveal font-display text-[32px] leading-[38px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] font-bold text-secondary text-balance">
                Find a Panda
              </h1>
              <p className="gsap-reveal font-body text-[17px] leading-[28px] text-on-surface-variant text-pretty">
                Explore registered Pujaris across Odisha and connect with
                someone suitable for your puja or ceremony.
              </p>
            </div>

            {/* Search & Filter Controls */}
            <div className="gsap-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-4 md:p-6 shadow-sm">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="filter-category"
                  className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                >
                  Category
                </Label>
                <Select
                  value={category}
                  onValueChange={(v) => {
                    if (v) {
                      setCategory(v);
                      setCeremony("all");
                    }
                  }}
                >
                  <SelectTrigger
                    id="filter-category"
                    className="w-full bg-surface border-outline-variant text-on-surface"
                  >
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.uuid} value={cat.uuid}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="filter-ceremony"
                  className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                >
                  Puja Ceremony
                </Label>
                <Select
                  value={ceremony}
                  onValueChange={(v) => v && setCeremony(v)}
                >
                  <SelectTrigger
                    id="filter-ceremony"
                    className="w-full bg-surface border-outline-variant text-on-surface"
                  >
                    <SelectValue placeholder="All Ceremonies" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ceremonies</SelectItem>
                    {visibleCeremonyOptions.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="filter-city"
                  className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                >
                  Location in Odisha
                </Label>
                <Select value={city} onValueChange={(v) => v && setCity(v)}>
                  <SelectTrigger
                    id="filter-city"
                    className="w-full bg-surface border-outline-variant text-on-surface"
                  >
                    <SelectValue placeholder="All Cities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    {cityOptions.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="filter-language"
                  className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                >
                  Language
                </Label>
                <Select
                  value={language}
                  onValueChange={(v) => v && setLanguage(v)}
                >
                  <SelectTrigger
                    id="filter-language"
                    className="w-full bg-surface border-outline-variant text-on-surface"
                  >
                    <SelectValue placeholder="All Languages" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Languages</SelectItem>
                    {languageOptions.map((lang) => (
                      <SelectItem key={lang} value={lang}>
                        {lang}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </GsapRevealSection>
        </section>

        {/* Pujari Directory Grid */}
        <section className="py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-96 rounded-lg bg-surface-container-low border border-outline-variant animate-pulse"
                  />
                ))}
              </div>
            ) : pandas.length === 0 ? (
              <div className="bg-surface-container-low border border-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
                <p className="font-title text-[20px] text-secondary">
                  No Pandas match your current filters
                </p>
                <p className="font-body text-[15px] text-on-surface-variant">
                  Try clearing one of the ceremony, city, or language filters.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setCategory("all");
                    setCeremony("all");
                    setCity("all");
                    setLanguage("all");
                  }}
                  className="rounded-full mt-2"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
              >
                <AnimatePresence mode="popLayout">
                  {pandas.map((panda) => {
                    const profile = panda.pandaProfile;
                    const profileHref = `/pandas/${profile?.slug ?? panda.uuid}`;
                    return (
                      <motion.article
                        key={panda.uuid}
                        layout
                        initial={{ opacity: 0.99, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.25 }}
                        className="h-full"
                      >
                        <Card className="h-full flex flex-col bg-surface-container-lowest border-outline-variant rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow p-0 gap-0">
                          <div className="aspect-[4/3] w-full overflow-hidden bg-surface-container-low">
                            <img
                              src={
                                profile?.imageUrl || "/images/panda-avatar-placeholder.svg"
                              }
                              alt={panda.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <CardContent className="p-6 flex-1 flex flex-col justify-between gap-4">
                            <div className="flex flex-col gap-1.5">
                              <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
                                {panda.city ?? "Odisha"} •{" "}
                                {(profile?.languages ?? ["Odia"]).join(", ")}
                              </span>
                              <h2 className="font-title text-[22px] leading-[28px] font-semibold text-secondary">
                                {panda.name}
                              </h2>
                              <p className="font-body text-[15px] leading-[24px] text-on-surface-variant text-pretty line-clamp-3">
                                {profile?.bio ??
                                  "Traditional Vedic rituals and family puja ceremonies."}
                              </p>
                            </div>
                            <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                              <span className="font-body text-[13px] text-on-surface-variant">
                                {(profile?.reviewCount ?? 0) > 0
                                  ? `★ ${profile?.rating.toFixed(1)} (${profile?.reviewCount})`
                                  : "New Pujari"}
                              </span>
                              <Link
                                href={profileHref}
                                className={cn(
                                  buttonVariants({ variant: "outline" }),
                                  "rounded-full px-5 py-2.5 h-auto bg-surface-container-lowest text-secondary border-outline-variant hover:bg-surface-container-low hover:border-secondary font-label text-[15px] font-medium"
                                )}
                              >
                                View Profile
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
