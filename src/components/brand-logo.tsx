import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandLogo({
  href = "/",
  subtitle,
  size = "md",
  className,
}: BrandLogoProps) {
  const iconSize =
    size === "sm" ? "w-7 h-7" : size === "lg" ? "w-10 h-10" : "w-9 h-9";
  const textSize =
    size === "sm" ? "text-[18px]" : "text-[22px]";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm",
        className
      )}
    >
      <svg
        className={cn(iconSize, "text-primary shrink-0")}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M20 4C14 11 10 17.5 10 24C10 29.5228 14.4772 34 20 34C25.5228 34 30 29.5228 30 24C30 17.5 26 11 20 4Z"
          stroke="currentColor"
          strokeWidth="1.75"
          fill="none"
        />
        <path
          d="M20 11C16.8 15.5 15 19.5 15 23.5C15 26.5376 17.2386 29 20 29C22.7614 29 25 26.5376 25 23.5C25 19.5 23.2 15.5 20 11Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="20" cy="23.5" r="2.2" fill="#C59B43" />
        <path
          d="M8 35.5H32"
          stroke="#C59B43"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col">
        <span
          className={cn(
            "font-title font-semibold text-secondary tracking-tight leading-tight",
            textSize
          )}
        >
          Panda Bhaina
        </span>
        {subtitle ? (
          <span className="font-label text-[11px] font-medium tracking-[0.5px] text-primary uppercase">
            {subtitle}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
