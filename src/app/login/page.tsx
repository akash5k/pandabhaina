"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getSession, signIn } from "next-auth/react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        toast.error(res.error);
        setLoading(false);
        return;
      }

      const session = await getSession();
      toast.success("Signed in successfully");

      if (session?.user?.userType === "ADMIN") {
        router.push("/admin/dashboard");
      } else if (session?.user?.userType === "PANDA") {
        router.push("/panda/dashboard");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      toast.error("Unable to sign in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12 bg-surface-container-low">
        <div className="w-full max-w-md flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-2">
            <Badge
              variant="outline"
              className="px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
            >
              Devotee &amp; Panda Portal
            </Badge>
            <h1 className="font-headline text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-semibold text-secondary">
              Welcome back
            </h1>
            <p className="font-body text-[15px] text-on-surface-variant">
              Sign in with your email and password to manage bookings.
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="login-email"
                  className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                >
                  Email Address
                </Label>
                <Input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-surface border-outline-variant"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="login-password"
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
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-surface border-outline-variant"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-full py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="pt-4 border-t border-outline-variant text-center">
              <p className="font-body text-[14px] text-on-surface-variant">
                New to Panda Bhaina?{" "}
                <Link
                  href="/register"
                  className="font-label font-medium text-primary hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
