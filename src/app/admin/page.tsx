"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand-logo";
import { FadeInUp } from "@/components/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@pandabhaina.in");
  const [password, setPassword] = useState("pandabhaina-admin");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        expectedUserType: "ADMIN",
        redirect: false,
      });

      if (res?.error) {
        toast.error(res.error);
        setLoading(false);
        return;
      }

      toast.success("Signed in to Panda Bhaina Admin");
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      toast.error("Unable to sign in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 py-12 bg-surface-container-low">
      <FadeInUp className="w-full max-w-md flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-2.5">
          <BrandLogo href="/" size="lg" />
          <Badge
            variant="outline"
            role="status"
            className="px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
          >
            Admin Portal
          </Badge>
        </div>

        {/* Login Card */}
        <main className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-secondary">
              Sign in to Admin
            </h1>
            <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
              Manage Pujari listings, devotee accounts, and puja booking
              requests.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="admin-email"
                className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
              >
                Admin Email
              </Label>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@pandabhaina.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="admin-password"
                  className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                >
                  Password
                </Label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="font-label text-[12px] font-medium text-primary hover:underline"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-surface border-outline-variant"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={remember}
                  onCheckedChange={(checked) => setRemember(Boolean(checked))}
                />
                <span className="font-body text-[13px] text-on-surface-variant">
                  Keep me signed in
                </span>
              </label>
              <Link
                href="/contact"
                className="font-body text-[13px] text-primary hover:underline"
              >
                Need access?
              </Link>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-full py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
            >
              {loading ? "Signing in..." : "Sign In to Dashboard"}
            </Button>
          </form>
        </main>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to pandabhaina.in</span>
          </Link>
        </div>
      </FadeInUp>
    </div>
  );
}
