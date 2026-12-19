"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { signOut, useSession } from "next-auth/react";
import { Calendar, LogOut, Search, Settings, Star } from "lucide-react";
import { toast } from "sonner";
import { ConfirmActionDialog } from "@/components/confirm-action-dialog";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface DevoteeBooking {
  id: number;
  uuid: string;
  ceremony: string;
  city: string;
  preferredDate: string;
  slotLabel: string | null;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  notes: string | null;
  hasReviewed?: boolean;
  panda: { uuid: string; name: string; city: string | null } | null;
}

export default function UserDashboardPage() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState<DevoteeBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewTarget, setReviewTarget] = useState<DevoteeBooking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const [cancelTarget, setCancelTarget] = useState<DevoteeBooking | null>(null);

  const [accountOpen, setAccountOpen] = useState(false);
  const [profName, setProfName] = useState("");
  const [profPhone, setProfPhone] = useState("");
  const [profCity, setProfCity] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);

  useEffect(() => {
    async function loadBookings() {
      try {
        const res = await fetch("/api/bookings");
        if (res.ok) {
          const data = await res.json();
          setBookings(data.bookings ?? []);
        }
      } finally {
        setLoading(false);
      }
    }
    loadBookings();
  }, []);

  async function handleReviewSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmittingReview(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingUuid: reviewTarget.uuid,
          rating,
          comment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to submit review.");
        return;
      }

      toast.success(
        data.message ?? "Review submitted! It will appear after admin approval."
      );
      setBookings((prev) =>
        prev.map((b) =>
          b.uuid === reviewTarget.uuid ? { ...b, hasReviewed: true } : b
        )
      );
      setReviewTarget(null);
      setComment("");
      setRating(5);
    } catch {
      toast.error("Unable to submit review right now.");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleCancelBooking(booking: DevoteeBooking) {
    const res = await fetch(`/api/bookings/${booking.uuid}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error ?? "Unable to cancel booking.");
      return;
    }
    toast.success("Booking cancelled");
    setBookings((prev) =>
      prev.map((b) =>
        b.uuid === booking.uuid ? { ...b, status: "CANCELLED" } : b
      )
    );
  }

  async function openAccountSettings() {
    setAccountOpen(true);
    setCurrentPassword("");
    setNewPassword("");
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const { user } = await res.json();
        setProfName(user?.name ?? "");
        setProfPhone(user?.phone ?? "");
        setProfCity(user?.city ?? "");
      }
    } catch {
      // Keep defaults
    }
  }

  async function handleAccountSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingAccount(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profName,
          phone: profPhone,
          city: profCity,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to update account.");
        return;
      }
      toast.success("Account updated");
      setAccountOpen(false);
    } finally {
      setSavingAccount(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1 py-10 md:py-14">
        <div className="max-w-5xl mx-auto px-6 md:px-10 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <Badge
                variant="outline"
                className="w-fit px-3 py-1 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
              >
                Devotee Account
              </Badge>
              <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
                Namaskar, {session?.user?.name ?? "Devotee"}
              </h1>
              <p className="font-body text-[15px] text-on-surface-variant">
                {session?.user?.email}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/find-a-panda"
                className={cn(
                  buttonVariants(),
                  "rounded-full px-5 py-2.5 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[14px] font-medium"
                )}
              >
                <Search className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Find a Panda
              </Link>
              <Button
                variant="outline"
                onClick={openAccountSettings}
                className="rounded-full px-5 py-2.5 h-auto border-outline-variant text-secondary hover:bg-surface-container-low"
              >
                <Settings className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Account Settings
              </Button>
              <Button
                variant="outline"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-full px-5 py-2.5 h-auto border-outline-variant text-secondary hover:bg-surface-container-low"
              >
                <LogOut className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          </div>

          {(() => {
            const unreviewed = bookings.find(
              (b) => b.status === "COMPLETED" && b.panda && !b.hasReviewed
            );
            if (!unreviewed) return null;
            return (
              <div className="bg-tertiary-container/60 border border-gold-accent/40 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Star
                    className="w-5 h-5 text-primary fill-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <p className="font-title text-[16px] font-semibold text-secondary">
                      Share your experience with {unreviewed.panda?.name}
                    </p>
                    <p className="font-body text-[13px] text-on-surface-variant">
                      Your {unreviewed.ceremony} ceremony is marked completed.
                      Leave a rating to help other devotees in Odisha.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={() => setReviewTarget(unreviewed)}
                  className="rounded-full bg-primary text-on-primary hover:bg-primary-container shrink-0 font-label text-[13px]"
                >
                  Leave a Review
                </Button>
              </div>
            );
          })()}

          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="font-title text-[22px] font-semibold text-secondary">
                Your Puja Booking Requests
              </h2>
            </div>

            {loading ? (
              <div className="h-24 rounded-lg bg-surface-container-low animate-pulse" />
            ) : bookings.length === 0 ? (
              <p className="font-body text-[15px] text-on-surface-variant">
                You have no active booking requests yet. Explore verified Pandas
                in Odisha to arrange your next ceremony.
              </p>
            ) : (
              <div className="divide-y divide-outline-variant">
                {bookings.map((b) => (
                  <div
                    key={b.uuid}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-body text-[16px] font-medium text-secondary">
                        {b.ceremony}
                      </p>
                      <p className="font-body text-[13px] text-on-surface-variant">
                        {b.panda?.name ?? "Unassigned"} • {b.city} •{" "}
                        {new Date(b.preferredDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {b.slotLabel ? ` • ${b.slotLabel}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="w-fit rounded-full bg-tertiary-container text-on-tertiary-container border-0">
                        {b.status}
                      </Badge>
                      {b.status === "PENDING" ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setCancelTarget(b)}
                          className="rounded-full text-destructive hover:bg-destructive/10 h-8"
                        >
                          Cancel
                        </Button>
                      ) : null}
                      {b.status === "COMPLETED" && b.panda ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setReviewTarget(b);
                            setRating(5);
                            setComment("");
                          }}
                          className="rounded-full border-outline-variant text-secondary h-8"
                        >
                          <Star
                            className="w-3.5 h-3.5 mr-1 fill-gold-accent text-gold-accent"
                            aria-hidden="true"
                          />
                          Leave a Review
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

      <Dialog
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
      >
        <DialogContent className="bg-surface-container-lowest border-outline-variant">
          <DialogHeader>
            <DialogTitle className="font-headline text-secondary">
              Review {reviewTarget?.panda?.name}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-1.5">
              <Label>Rating</Label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    className="p-1"
                  >
                    <Star
                      className={cn(
                        "w-6 h-6 transition-colors",
                        star <= rating
                          ? "fill-gold-accent text-gold-accent"
                          : "text-outline-variant"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="rev-comment">Your Experience</Label>
              <Textarea
                id="rev-comment"
                rows={3}
                required
                placeholder="Share how the ceremony went..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewTarget(null)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submittingReview}
                className="rounded-full bg-primary text-on-primary"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
        <DialogContent className="bg-surface-container-lowest border-outline-variant">
          <DialogHeader>
            <DialogTitle className="font-headline text-secondary">
              Account Settings
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAccountSave} className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="acc-name">Full Name</Label>
              <Input
                id="acc-name"
                required
                value={profName}
                onChange={(e) => setProfName(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="acc-phone">Phone</Label>
                <Input
                  id="acc-phone"
                  value={profPhone}
                  onChange={(e) => setProfPhone(e.target.value)}
                  className="bg-surface border-outline-variant"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="acc-city">City</Label>
                <Input
                  id="acc-city"
                  value={profCity}
                  onChange={(e) => setProfCity(e.target.value)}
                  className="bg-surface border-outline-variant"
                />
              </div>
            </div>
            <div className="pt-2 border-t border-outline-variant flex flex-col gap-3">
              <span className="font-label text-[12px] uppercase tracking-wider text-primary font-semibold">
                Change Password (Optional)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="acc-cur-pw">Current Password</Label>
                  <Input
                    id="acc-cur-pw"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="acc-new-pw">New Password</Label>
                  <Input
                    id="acc-new-pw"
                    type="password"
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAccountOpen(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingAccount}
                className="rounded-full bg-primary text-on-primary"
              >
                {savingAccount ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title="Cancel Booking Request?"
        description={
          cancelTarget
            ? `Cancel your pending ${cancelTarget.ceremony} booking in ${cancelTarget.city}?`
            : ""
        }
        confirmLabel="Cancel Booking"
        variant="destructive"
        onConfirm={async () => {
          if (cancelTarget) {
            await handleCancelBooking(cancelTarget);
          }
        }}
      />

      <SiteFooter />
    </div>
  );
}
