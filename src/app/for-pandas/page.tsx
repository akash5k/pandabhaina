"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FadeInUp, GsapRevealSection } from "@/components/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ForPandasPage() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [services, setServices] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    toast.success("Pre-launch registration saved", {
      description: "We will notify you when Panda onboarding opens on pandabhaina.in.",
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Invitation & Benefits */}
          <GsapRevealSection
            immediate
            className="lg:col-span-6 flex flex-col items-start gap-6"
          >
            <Badge
              variant="outline"
              role="status"
              className="gsap-reveal px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
            >
              Panda Registration Opening Soon
            </Badge>

            <h1 className="gsap-reveal font-display text-[32px] leading-[38px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] font-bold text-secondary text-balance">
              Are you a Panda / Pujari?
            </h1>

            <p className="gsap-reveal font-body text-[17px] leading-[28px] text-on-surface-variant max-w-prose text-pretty">
              Be part of Panda Bhaina. Panda registration and service listings
              will open at launch, helping devotees across Odisha discover your
              ritual expertise with respect and clarity.
            </p>

            <div className="gsap-reveal w-full overflow-hidden rounded-xl border border-outline-variant aspect-[4/3] bg-surface-container-low">
              <img
                src="/images/05_for_pandas_0.jpg"
                alt="Odia Pujari preparing sacred puja offerings"
                className="w-full h-full object-cover"
              />
            </div>
          </GsapRevealSection>

          {/* Right: Pre-Launch Registration Form */}
          <FadeInUp delay={0.1} className="lg:col-span-6">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-[28px] leading-[36px] font-semibold text-secondary">
                  Register as a Panda
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant">
                  Share your details to be notified when Panda onboarding opens
                  at launch.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="panda-name"
                    className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                  >
                    Full Name
                  </Label>
                  <Input
                    id="panda-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="e.g., Pandit Raghunath Mishra"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="panda-city"
                      className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                    >
                      City / District in Odisha
                    </Label>
                    <Input
                      id="panda-city"
                      type="text"
                      required
                      placeholder="e.g., Puri, Bhubaneswar"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="bg-surface border-outline-variant"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="panda-phone"
                      className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                    >
                      Phone Number
                    </Label>
                    <Input
                      id="panda-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+91"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="bg-surface border-outline-variant"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="panda-services"
                    className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                  >
                    Puja Services Offered
                  </Label>
                  <Textarea
                    id="panda-services"
                    rows={3}
                    placeholder="Satyanarayana Puja, Griha Pravesh, Vivaha Samskara..."
                    value={services}
                    onChange={(e) => setServices(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-full py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
                >
                  Register as a Panda
                </Button>
              </form>

              {submitted ? (
                <p
                  role="status"
                  className="p-4 rounded-lg bg-tertiary-container border border-gold-accent/40 font-body text-[13px] text-on-tertiary-container"
                >
                  Thank you. Panda registration and service listings will open
                  at launch on pandabhaina.in.
                </p>
              ) : null}
            </div>
          </FadeInUp>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
