"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, User as UserIcon, X } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/for-pandas", label: "For Pandas" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();

  const dashboardHref =
    session?.user?.userType === "ADMIN"
      ? "/admin/dashboard"
      : session?.user?.userType === "PANDA"
      ? "/panda/dashboard"
      : "/dashboard";

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between gap-4">
        <BrandLogo href="/" />

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center gap-8"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "font-label text-[15px] font-medium transition-colors duration-150",
                  isActive
                    ? "text-primary font-semibold"
                    : "text-on-surface-variant hover:text-primary"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/find-a-panda"
            className={cn(
              buttonVariants(),
              "rounded-full px-6 py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
            )}
          >
            Find a Panda
          </Link>
          {session?.user ? (
            <div className="flex items-center gap-3 pl-3 border-l border-outline-variant">
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 rounded-full bg-surface-container-low border border-outline-variant px-3.5 py-1.5 font-label text-[14px] font-medium text-secondary hover:border-primary hover:text-primary transition-colors max-w-[180px]"
                title="Go to Dashboard"
              >
                <UserIcon className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {session.user.name ?? "Account"}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-[14px] font-medium text-on-surface-variant hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={cn(
                "font-label text-[15px] font-medium transition-colors duration-150",
                pathname === "/login"
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant hover:text-primary"
              )}
            >
              Sign In
            </Link>
          )}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-nav-drawer"
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-low text-secondary border border-outline-variant hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden overflow-hidden border-t border-outline-variant bg-surface"
          >
            <nav
              className="flex flex-col gap-3 px-6 py-6"
              aria-label="Mobile navigation"
            >
              {NAV_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "py-2 font-label text-[15px] font-medium transition-colors",
                      isActive
                        ? "text-primary font-semibold"
                        : "text-on-surface-variant hover:text-primary"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/find-a-panda"
                onClick={() => setOpen(false)}
                className={cn(
                  buttonVariants(),
                  "mt-2 w-full rounded-full py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
                )}
              >
                Find a Panda
              </Link>
              {session?.user ? (
                <div className="mt-2 pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-2 font-label text-[15px] font-medium text-secondary hover:text-primary truncate"
                  >
                    <UserIcon className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {session.user.name ?? "Dashboard"}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      signOut({ callbackUrl: "/" });
                    }}
                    className="inline-flex items-center gap-1.5 font-label text-[14px] font-medium text-destructive hover:underline shrink-0"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="py-2 font-label text-[15px] font-medium text-on-surface-variant hover:text-primary"
                >
                  Sign In / Register
                </Link>
              )}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
