import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter() {
  return (
    <footer className="bg-surface-container-low border-t border-outline-variant py-12">
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <BrandLogo href="/" size="sm" />
            <p className="font-body text-[15px] text-on-surface-variant">
              Celebrating tradition. Connecting people.
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-6"
            aria-label="Footer navigation"
          >
            <Link
              href="/"
              className="font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              Home
            </Link>
            <Link
              href="/how-it-works"
              className="font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="/for-pandas"
              className="font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              For Pandas
            </Link>
            <Link
              href="/contact"
              className="font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              Contact
            </Link>
            <Link
              href="/admin"
              className="font-label text-[15px] font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              Admin
            </Link>
          </nav>
        </div>

        <div className="pt-6 border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="font-body text-[13px] text-on-surface-variant">
            © 2026 Panda Bhaina. All rights reserved.
          </p>
          <p className="font-body text-[13px] text-on-surface-variant">
            pandabhaina.in
          </p>
        </div>
      </div>
    </footer>
  );
}
