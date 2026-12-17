"use client";

import { useState, type FormEvent } from "react";
import { Globe, MapPin } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FadeInUp, GsapRevealSection } from "@/components/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contactInfo, message }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not send message.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      setName("");
      setContactInfo("");
      setMessage("");
      toast.success("Message sent", {
        description: "Thank you for reaching out. We will respond shortly.",
      });
    } catch {
      toast.error("Unable to send message right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Info */}
          <GsapRevealSection
            immediate
            className="lg:col-span-5 flex flex-col items-start gap-6"
          >
            <Badge
              variant="outline"
              role="status"
              className="gsap-reveal px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
            >
              Get in Touch
            </Badge>

            <h1 className="gsap-reveal font-display text-[32px] leading-[38px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] font-bold text-secondary text-balance">
              Contact Panda Bhaina
            </h1>

            <p className="gsap-reveal font-body text-[17px] leading-[28px] text-on-surface-variant text-pretty">
              Have a question about upcoming puja bookings or Panda onboarding
              in Odisha? We&apos;d be glad to hear from you.
            </p>

            <div className="gsap-reveal w-full bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <Globe
                  className="w-5 h-5 text-primary mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-title text-[18px] font-semibold text-secondary">
                    Website
                  </h2>
                  <p className="font-body text-[15px] text-on-surface-variant">
                    pandabhaina.in
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <MapPin
                  className="w-5 h-5 text-primary mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-title text-[18px] font-semibold text-secondary">
                    Region
                  </h2>
                  <p className="font-body text-[15px] text-on-surface-variant">
                    Odisha, India
                  </p>
                </div>
              </div>
            </div>
          </GsapRevealSection>

          {/* Right: Inquiry Form */}
          <FadeInUp delay={0.1} className="lg:col-span-7">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-4">
              <h2 className="font-headline text-[28px] leading-[36px] font-semibold text-secondary">
                Send a Message
              </h2>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="contact-name"
                      className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                    >
                      Your Name
                    </Label>
                    <Input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-surface border-outline-variant"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="contact-email"
                      className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                    >
                      Email or Phone
                    </Label>
                    <Input
                      id="contact-email"
                      type="text"
                      required
                      placeholder="How can we reach you?"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      className="bg-surface border-outline-variant"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="contact-message"
                    className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                  >
                    Message
                  </Label>
                  <Textarea
                    id="contact-message"
                    rows={4}
                    required
                    placeholder="Share your question or feedback..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-fit rounded-full px-6 py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
                >
                  {submitting ? "Sending..." : "Send Message"}
                </Button>
              </form>

              {submitted ? (
                <p
                  role="status"
                  className="p-4 rounded-lg bg-tertiary-container border border-gold-accent/40 font-body text-[13px] text-on-tertiary-container"
                >
                  Thank you for reaching out. We are preparing for launch and
                  will respond shortly.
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
