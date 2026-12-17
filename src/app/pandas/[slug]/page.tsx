"use client";

import Link from "next/link";
import { Suspense, use, useEffect, useState, type FormEvent } from "react";
import { useSession } from "next-auth/react";
import { ArrowLeft, Star } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FadeInUp } from "@/components/motion-primitives";
import { Badge } from "@/components/ui/badge";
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

interface PandaDetail {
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
  };
  reviewsReceived: {
    id: number;
    uuid: string;
    reviewerName: string;
    ceremony: string;
    city: string;
    rating: number;
    comment: string;
  }[];
}

interface MasterSlot {
  uuid: string;
  label: string;
  startTime: string;
  endTime: string;
}

interface MasterCeremony {
  name: string;
  description: string | null;
  samagriList: string[];
  suggestedDakshina: number | null;
  category: { name: string } | null;
}

function PandaProfileContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { data: session } = useSession();

  const [panda, setPanda] = useState<PandaDetail | null>(null);
  const [slots, setSlots] = useState<MasterSlot[]>([]);
  const [ceremonyMeta, setCeremonyMeta] = useState<MasterCeremony[]>([]);
  const [loading, setLoading] = useState(true);
  const [ceremony, setCeremony] = useState("Satyanarayana Puja");
  const [date, setDate] = useState("");
  const [slotUuid, setSlotUuid] = useState("");
  const [devoteeName, setDevoteeName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const effectiveDevoteeName = devoteeName || session?.user?.name || "";

  useEffect(() => {
    const controller = new AbortController();
    async function loadMasters() {
      try {
        const res = await fetch("/api/masters", { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          const loadedSlots: MasterSlot[] = data.slots ?? [];
          setSlots(loadedSlots);
          setCeremonyMeta(data.ceremonies ?? []);
          if (loadedSlots.length) {
            setSlotUuid(loadedSlots[0].uuid);
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") setSlots([]);
      }
    }
    loadMasters();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadPanda() {
      setLoading(true);
      try {
        const res = await fetch(`/api/pandas/${encodeURIComponent(slug)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setPanda(data.panda);
          if (data.panda?.pandaProfile?.services?.length) {
            setCeremony(data.panda.pandaProfile.services[0]);
          }
        } else {
          setPanda(null);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setPanda(null);
        }
      } finally {
        setLoading(false);
      }
    }
    loadPanda();
    return () => controller.abort();
  }, [slug]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!panda) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pandaUuid: panda.uuid,
          ceremony,
          preferredDate: date,
          slotUuid: slotUuid || undefined,
          devoteeName: effectiveDevoteeName,
          city: panda.city ?? "Odisha",
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not submit booking request.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      toast.success("Booking request submitted", {
        description: `Your ${ceremony} request for ${panda.name} has been saved.`,
      });
    } catch {
      toast.error("Unable to submit booking request right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1 py-12 md:py-14">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-8">
          <div>
            <Link
              href="/find-a-panda"
              className="inline-flex items-center gap-2 font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to all Pandas</span>
            </Link>
          </div>

          {loading ? (
            <div className="h-96 rounded-xl bg-surface-container-low border border-outline-variant animate-pulse" />
          ) : !panda ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
              <h1 className="font-title text-[24px] text-secondary">
                Panda profile not found
              </h1>
              <p className="font-body text-[15px] text-on-surface-variant">
                This Pujari profile may be unavailable or pending verification.
              </p>
              <Link
                href="/find-a-panda"
                className="font-label text-[15px] font-medium text-primary hover:underline"
              >
                Browse all Pandas
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Pujari Details */}
              <FadeInUp className="lg:col-span-7 flex flex-col gap-6">
                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-0">
                    <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-surface-container-low">
                      <img
                        src={
                          panda.pandaProfile.imageUrl ||
                          "/images/panda-avatar-placeholder.svg"
                        }
                        alt={panda.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-7 p-6 flex flex-col justify-center gap-2.5">
                      <Badge
                        variant="outline"
                        role="status"
                        className="w-fit px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
                      >
                        {panda.city ?? "Odisha"}, Odisha
                      </Badge>
                      <h1 className="font-headline text-[28px] leading-[34px] md:text-[36px] md:leading-[44px] font-semibold text-secondary">
                        {panda.name}
                      </h1>
                      <p className="font-body text-[15px] text-on-surface-variant">
                        {panda.pandaProfile.experienceYears} years experience •
                        Languages: {panda.pandaProfile.languages.join(", ")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
                  <h2 className="font-title text-[22px] font-semibold text-secondary">
                    About &amp; Tradition
                  </h2>
                  <p className="font-body text-[15px] leading-[24px] text-on-surface-variant text-pretty">
                    {panda.pandaProfile.bio ??
                      "Guides families through authentic household and temple-inspired rituals with clarity and devotion."}
                  </p>

                  <h3 className="font-title text-[18px] font-semibold text-secondary pt-1">
                    Puja Services Offered
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {panda.pandaProfile.services.map((service) => (
                      <span
                        key={service}
                        className="px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-[12px] font-medium text-secondary"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Devotee Reviews */}
                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-outline-variant">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
                        Devotee Reviews
                      </span>
                      <h2 className="font-title text-[22px] font-semibold text-secondary">
                        Shared Experiences
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Star
                        className="w-4 h-4 fill-gold-accent text-gold-accent"
                        aria-hidden="true"
                      />
                      <span className="font-title text-[18px] font-semibold text-secondary tabular-nums">
                        {panda.pandaProfile.reviewCount > 0
                          ? panda.pandaProfile.rating.toFixed(1)
                          : "New"}
                      </span>
                      <span className="font-body text-[13px] text-on-surface-variant">
                        ({panda.pandaProfile.reviewCount} reviews)
                      </span>
                    </div>
                  </div>

                  {panda.reviewsReceived.length === 0 ? (
                    <p className="font-body text-[14px] text-on-surface-variant">
                      No reviews shared yet.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {panda.reviewsReceived.map((rev) => (
                        <article
                          key={rev.uuid}
                          className="bg-surface-container-low border border-outline-variant rounded-lg p-4 flex flex-col gap-1.5"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                            <span className="font-title text-[18px] font-semibold text-secondary">
                              {rev.reviewerName}
                            </span>
                            <span className="font-body text-[13px] text-on-surface-variant">
                              {rev.ceremony} • {rev.city}
                            </span>
                          </div>
                          <div
                            className="flex items-center gap-0.5 text-gold-accent"
                            aria-label={`${rev.rating} out of 5 stars`}
                          >
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star
                                key={idx}
                                className="w-3.5 h-3.5 fill-gold-accent text-gold-accent"
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <p className="font-body text-[15px] leading-[24px] text-on-surface-variant text-pretty">
                            {rev.comment}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </FadeInUp>

              {/* Right: Booking Request Form */}
              <FadeInUp delay={0.1} className="lg:col-span-5">
                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary">
                      Simple Bookings
                    </span>
                    <h2 className="font-headline text-[28px] leading-[36px] font-semibold text-secondary">
                      Connect and arrange
                    </h2>
                    <p className="font-body text-[13px] text-on-surface-variant">
                      Send a booking request to coordinate the details for your
                      sacred occasion.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="puja-type"
                        className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                      >
                        Ceremony
                      </Label>
                      <Select
                        value={ceremony}
                        onValueChange={(v) => v && setCeremony(v)}
                      >
                        <SelectTrigger
                          id="puja-type"
                          className="w-full bg-surface border-outline-variant text-on-surface"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {panda.pandaProfile.services.map((service) => (
                            <SelectItem key={service} value={service}>
                              {service}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {(() => {
                        const meta = ceremonyMeta.find(
                          (m) => m.name === ceremony
                        );
                        if (!meta) return null;
                        return (
                          <div className="mt-1.5 rounded-lg border border-outline-variant bg-surface-container-low p-3 flex flex-col gap-1.5">
                            {meta.description ? (
                              <p className="font-body text-[12px] text-on-surface-variant">
                                {meta.category ? `${meta.category.name} — ` : ""}
                                {meta.description}
                              </p>
                            ) : null}
                            {meta.suggestedDakshina ? (
                              <p className="font-label text-[12px] font-semibold text-primary tabular-nums">
                                Suggested Dakshina: ₹{meta.suggestedDakshina}
                              </p>
                            ) : null}
                            {meta.samagriList?.length ? (
                              <p className="font-body text-[12px] text-secondary">
                                <span className="font-semibold">Samagri:</span>{" "}
                                {meta.samagriList.join(", ")}
                              </p>
                            ) : null}
                          </div>
                        );
                      })()}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="puja-date"
                        className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                      >
                        Preferred Date
                      </Label>
                      <Input
                        id="puja-date"
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="bg-surface border-outline-variant"
                      />
                    </div>

                    {slots.length > 0 ? (
                      <div className="flex flex-col gap-1.5">
                        <Label
                          htmlFor="puja-slot"
                          className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                        >
                          Preferred Slot
                        </Label>
                        <Select
                          value={slotUuid}
                          onValueChange={(v) => v && setSlotUuid(v)}
                        >
                          <SelectTrigger
                            id="puja-slot"
                            className="w-full bg-surface border-outline-variant text-on-surface"
                          >
                            <SelectValue placeholder="Select a slot" />
                          </SelectTrigger>
                          <SelectContent>
                            {slots.map((s) => (
                              <SelectItem key={s.uuid} value={s.uuid}>
                                {s.label} ({s.startTime} – {s.endTime})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}

                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="devotee-name"
                        className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                      >
                        Your Name
                      </Label>
                      <Input
                        id="devotee-name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Enter your full name"
                        value={effectiveDevoteeName}
                        onChange={(e) => setDevoteeName(e.target.value)}
                        className="bg-surface border-outline-variant"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="puja-notes"
                        className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                      >
                        Location &amp; Notes
                      </Label>
                      <Textarea
                        id="puja-notes"
                        rows={3}
                        placeholder="City, preferred muhurat, or samagri notes..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="bg-surface border-outline-variant"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
                    >
                      {submitting ? "Sending..." : "Send Booking Request"}
                    </Button>
                  </form>

                  {submitted ? (
                    <p
                      role="status"
                      className="p-4 rounded-lg bg-tertiary-container border border-gold-accent/40 font-body text-[13px] text-on-tertiary-container"
                    >
                      Your booking request has been saved and routed to{" "}
                      {panda.name}.
                    </p>
                  ) : null}
                </div>
              </FadeInUp>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export default function PandaProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <PandaProfileContent params={params} />
    </Suspense>
  );
}
