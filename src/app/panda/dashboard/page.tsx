"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { Calendar, LogOut, UserCog } from "lucide-react";
import { toast } from "sonner";
import { ConfirmActionDialog } from "@/components/confirm-action-dialog";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PandaBooking {
  id: number;
  uuid: string;
  devoteeName: string;
  city: string;
  ceremony: string;
  preferredDate: string;
  notes: string | null;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
}

export default function PandaDashboardPage() {
  const { data: session } = useSession();
  const isPending = session?.user?.status === "PENDING_REVIEW";
  const [bookings, setBookings] = useState<PandaBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmBooking, setConfirmBooking] = useState<{
    uuid: string;
    devoteeName: string;
    status: "CONFIRMED" | "COMPLETED";
  } | null>(null);

  async function loadBookings() {
    try {
      const res = await fetch("/api/panda/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function updateStatus(
    uuid: string,
    status: "CONFIRMED" | "COMPLETED"
  ) {
    const res = await fetch(`/api/bookings/${uuid}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Booking marked as ${status.toLowerCase()}`);
      loadBookings();
    } else {
      toast.error("Failed to update booking status");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1 py-10 md:py-14">
        <div className="max-w-5xl mx-auto px-6 md:px-10 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="px-3 py-1 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
                >
                  Panda / Pujari Portal
                </Badge>
                <Badge
                  className={
                    isPending
                      ? "rounded-full bg-tertiary-container text-on-tertiary-container border-0"
                      : "rounded-full bg-secondary-container text-on-secondary-container border-0"
                  }
                >
                  {isPending ? "Pending Review" : "Verified"}
                </Badge>
              </div>
              <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
                {session?.user?.name ?? "Panda Dashboard"}
              </h1>
              <p className="font-body text-[15px] text-on-surface-variant">
                {session?.user?.email}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/panda/profile"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "rounded-full px-5 py-2.5 h-auto border-outline-variant text-secondary hover:bg-surface-container-low"
                )}
              >
                <UserCog className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Edit Profile
              </Link>
              <Button
                variant="outline"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-fit rounded-full px-5 py-2.5 h-auto border-outline-variant text-secondary hover:bg-surface-container-low"
              >
                <LogOut className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          </div>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="font-title text-[22px] font-semibold text-secondary">
                Incoming Ceremony Requests
              </h2>
            </div>

            {loading ? (
              <div className="h-24 rounded-lg bg-surface-container-low animate-pulse" />
            ) : bookings.length === 0 ? (
              <p className="font-body text-[15px] text-on-surface-variant">
                {isPending
                  ? "Your Pujari profile is currently under admin review. Once verified, you will appear in the Find a Panda directory and receive booking requests here."
                  : "No new ceremony requests right now. Devotee bookings assigned to you will appear here."}
              </p>
            ) : (
              <div className="divide-y divide-outline-variant">
                {bookings.map((b) => (
                  <div
                    key={b.uuid}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5">
                      <p className="font-body text-[16px] font-medium text-secondary">
                        {b.ceremony} — {b.devoteeName}
                      </p>
                      <p className="font-body text-[13px] text-on-surface-variant">
                        {b.city} •{" "}
                        {new Date(b.preferredDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                      {b.notes ? (
                        <p className="font-body text-[13px] text-on-surface-variant">
                          {b.notes}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="rounded-full bg-tertiary-container text-on-tertiary-container border-0">
                        {b.status}
                      </Badge>
                      {b.status === "PENDING" ? (
                        <Button
                          size="sm"
                          onClick={() =>
                            setConfirmBooking({
                              uuid: b.uuid,
                              devoteeName: b.devoteeName,
                              status: "CONFIRMED",
                            })
                          }
                          className="rounded-full bg-primary text-on-primary"
                        >
                          Confirm
                        </Button>
                      ) : null}
                      {b.status === "CONFIRMED" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setConfirmBooking({
                              uuid: b.uuid,
                              devoteeName: b.devoteeName,
                              status: "COMPLETED",
                            })
                          }
                          className="rounded-full"
                        >
                          Complete
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />

      <ConfirmActionDialog
        open={Boolean(confirmBooking)}
        onOpenChange={(open) => {
          if (!open) setConfirmBooking(null);
        }}
        title={
          confirmBooking?.status === "COMPLETED"
            ? "Mark Ceremony Completed?"
            : "Confirm Booking?"
        }
        description={
          confirmBooking
            ? `Update ${confirmBooking.devoteeName}'s booking to ${confirmBooking.status.toLowerCase()}?`
            : ""
        }
        confirmLabel={
          confirmBooking?.status === "COMPLETED" ? "Complete" : "Confirm"
        }
        onConfirm={async () => {
          if (confirmBooking) {
            await updateStatus(confirmBooking.uuid, confirmBooking.status);
          }
        }}
      />
    </div>
  );
}
