"use client";

import Link from "next/link";

import { useBranding } from "@/components/layout/branding-provider";
import { cn } from "@/lib/cn";

type BrandProps = {
  className?: string;
  compact?: boolean;
  href?: string;
  labelClassName?: string;
};

export function Brand({
  className = "",
  compact = false,
  href = "/",
  labelClassName = "",
}: BrandProps) {
  const { logoUrl, productName } = useBranding();

  // An install's own logo stands in for the mark and the name. The link
  // still carries the name, for people who cannot see the picture.
  if (logoUrl) {
    return (
      <Link
        aria-label={productName}
        className={cn("inline-flex min-w-0 items-center", className)}
        href={href}
      >
        <BrandLogo compact={compact} src={logoUrl} />
      </Link>
    );
  }

  return (
    <Link
      aria-label={productName}
      className={cn(
        "inline-flex min-w-0 items-center gap-2.5 text-(--fg)",
        className,
      )}
      href={href}
    >
      <BrandMark />
      {!compact ? (
        <span
          className={cn(
            "max-w-[52vw] truncate text-[1.125rem] font-extrabold tracking-[-0.02em] sm:max-w-[22rem] sm:text-[1.1875rem]",
            labelClassName,
          )}
        >
          {productName}
        </span>
      ) : null}
    </Link>
  );
}

/** The install's own logo, kept to the height of the header. */
export function BrandLogo({
  className = "",
  compact = false,
  src,
}: {
  className?: string;
  compact?: boolean;
  src: string;
}) {
  return (
    // Served by this site at an address that changes with the image:
    // next/image would only add a second copy to keep in step.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      className={cn(
        "block h-8 w-auto object-contain object-left",
        compact ? "max-w-10" : "max-w-[44vw] sm:max-w-44",
        className,
      )}
      decoding="async"
      src={src}
    />
  );
}

/**
 * A page with a folded corner, cut into an S, on a tile in the accent color.
 * Decorative: the link carries the name. Keep in step with src/app/icon.svg.
 */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-7 shrink-0 rounded-[0.5625rem] bg-(--accent)",
        className,
      )}
    >
      <svg className="size-full" fill="none" viewBox="0 0 64 64">
        <path
          d="M22 11H37L48 22H29.75A2.75 2.75 0 0 0 29.75 27.5H42A6 6 0 0 1 48 33.5V47A6 6 0 0 1 42 53H18.5A2.5 2.5 0 0 1 16 50.5V45A2.5 2.5 0 0 1 18.5 42.5H34.25A2.75 2.75 0 0 0 34.25 37H22A6 6 0 0 1 16 31V17A6 6 0 0 1 22 11Z"
          fill="#fff"
        />
        {/* The fold: the accent showing through, whatever color it is. */}
        <path
          d="M37 11L48 22H41A4 4 0 0 1 37 18Z"
          fill="var(--accent)"
          fillOpacity="0.5"
        />
      </svg>
    </span>
  );
}
