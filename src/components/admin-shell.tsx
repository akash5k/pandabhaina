"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { signOut } from "next-auth/react";
import {
  Calendar,
  ChevronDown,
  ExternalLink,
  Landmark,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Star,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/brand-logo";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface AdminNavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  children?: { href: string; label: string }[];
}

const ADMIN_NAV: AdminNavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/pandas", label: "Pandas / Pujaris", icon: Landmark },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/bookings", label: "Booking Requests", icon: Calendar },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquare },
  {
    href: "/admin/masters",
    label: "Masters",
    icon: Layers,
    children: [
      { href: "/admin/masters/categories", label: "Ceremony Categories" },
      { href: "/admin/masters/ceremonies", label: "Ceremonies" },
      { href: "/admin/masters/locations", label: "Locations" },
      { href: "/admin/masters/languages", label: "Languages" },
      { href: "/admin/masters/slots", label: "Booking Slots" },
    ],
  },
];

const ADMIN_SEARCH_PAGES = [
  { href: "/admin/dashboard", label: "Dashboard", group: "Overview", keywords: "home kpi metrics" },
  { href: "/admin/pandas", label: "Pandas / Pujaris", group: "Directory", keywords: "pujari list" },
  { href: "/admin/pandas/form", label: "Add Panda", group: "Directory", keywords: "create new pujari" },
  { href: "/admin/users", label: "Users", group: "Accounts", keywords: "devotees customers" },
  { href: "/admin/bookings", label: "Booking Requests", group: "Bookings", keywords: "orders puja requests" },
  { href: "/admin/reviews", label: "Reviews", group: "Moderation", keywords: "ratings feedback testimonials" },
  { href: "/admin/inquiries", label: "Inquiries", group: "Support", keywords: "contact messages questions" },
  { href: "/admin/masters/categories", label: "Ceremony Categories", group: "Masters", keywords: "masters groups config settings" },
  { href: "/admin/masters/ceremonies", label: "Ceremonies", group: "Masters", keywords: "puja rituals masters config settings" },
  { href: "/admin/masters/locations", label: "Locations", group: "Masters", keywords: "cities odisha masters config settings" },
  { href: "/admin/masters/languages", label: "Languages", group: "Masters", keywords: "odia hindi sanskrit masters config settings" },
  { href: "/admin/masters/slots", label: "Booking Slots", group: "Masters", keywords: "time muhurat masters config settings" },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mastersOpen, setMastersOpen] = useState(
    pathname.startsWith("/admin/masters")
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ADMIN_SEARCH_PAGES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  function navigateTo(href: string) {
    setSearchQuery("");
    setSearchFocused(false);
    onNavigate?.();
    router.push(href);
  }

  function handleSearchKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && suggestions.length > 0) {
      e.preventDefault();
      navigateTo(suggestions[0].href);
    } else if (e.key === "Escape") {
      setSearchFocused(false);
    }
  }

  return (
    <div className="flex flex-col justify-between h-full gap-8">
      <div className="flex flex-col gap-6">
        <div className="hidden lg:block">
          <BrandLogo href="/admin/dashboard" subtitle="Admin Panel" />
        </div>

        {/* Sidebar Quick Page Search */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search..."
            aria-label="Search admin pages"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
            onKeyDown={handleSearchKeyDown}
            className="pl-9 h-9 bg-surface border-outline-variant text-[13px]"
          />

          {searchFocused && searchQuery.trim().length > 0 ? (
            <div
              role="listbox"
              aria-label="Page suggestions"
              className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-lg border border-outline-variant bg-surface-container-lowest shadow-md overflow-hidden"
            >
              {suggestions.length === 0 ? (
                <p className="px-3 py-2.5 font-body text-[13px] text-on-surface-variant">
                  No matching pages
                </p>
              ) : (
                suggestions.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    role="option"
                    aria-selected={pathname === item.href}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      navigateTo(item.href);
                    }}
                    className="w-full px-3 py-2 text-left flex flex-col hover:bg-surface-container-low transition-colors border-b last:border-b-0 border-outline-variant/60"
                  >
                    <span className="font-label text-[13px] font-medium text-secondary">
                      {item.label}
                    </span>
                    <span className="font-body text-[11px] text-on-surface-variant">
                      {item.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : null}
        </div>

        <nav className="flex flex-col gap-1" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;

            if (item.children?.length) {
              const isParentActive = pathname.startsWith(item.href);
              return (
                <div key={item.href} className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => setMastersOpen((prev) => !prev)}
                    aria-expanded={mastersOpen}
                    className={cn(
                      "flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg font-label text-[15px] font-medium transition-colors text-left w-full",
                      isParentActive
                        ? "bg-secondary-container text-secondary"
                        : "text-on-surface-variant hover:bg-surface-container hover:text-secondary"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 shrink-0 transition-transform duration-150",
                        mastersOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {mastersOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="overflow-hidden pl-7 flex flex-col gap-1"
                      >
                        {item.children.map((sub) => {
                          const isSubActive = pathname === sub.href;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={onNavigate}
                              aria-current={isSubActive ? "page" : undefined}
                              className={cn(
                                "px-3 py-2 rounded-lg font-label text-[14px] font-medium transition-colors",
                                isSubActive
                                  ? "bg-primary text-on-primary"
                                  : "text-on-surface-variant hover:bg-surface-container hover:text-secondary"
                              )}
                            >
                              {sub.label}
                            </Link>
                          );
                        })}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            }

            const isActive =
              item.href === "/admin/dashboard"
                ? pathname === "/admin/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-label text-[15px] font-medium transition-colors",
                  isActive
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-secondary"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-outline-variant flex flex-col gap-1">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3.5 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container font-label text-[15px] font-medium transition-colors"
        >
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Public Site</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            signOut({ callbackUrl: "/admin" });
          }}
          className="flex items-center gap-3 px-3.5 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-destructive font-label text-[15px] font-medium transition-colors text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export function AdminShell({
  children,
  maxWidth = "",
}: {
  children: ReactNode;
  maxWidth?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Mobile Admin Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo href="/admin/dashboard" size="sm" />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close admin menu" : "Open admin menu"}
            aria-expanded={open}
            aria-controls="admin-mobile-drawer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-secondary border border-outline-variant hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors"
          >
            {open ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              id="admin-mobile-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="overflow-hidden border-t border-outline-variant bg-surface-container-low px-4 sm:px-6 py-5"
            >
              <SidebarContent onNavigate={() => setOpen(false)} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 min-h-screen flex-col justify-between bg-surface-container-low border-r border-outline-variant p-6">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main
        className={cn(
          "flex-1 min-w-0 w-full p-4 sm:p-6 md:p-10 flex flex-col gap-6",
          maxWidth
        )}
      >
        {children}
      </main>
    </div>
  );
}
