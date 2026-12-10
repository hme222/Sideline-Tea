"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// A header link that marks itself as the current section, for sighted and screen-reader users.
export function NavLink({
  href,
  alsoFor = [],
  children,
}: {
  href: string;
  /** Other sections that live under this link, so it stays marked while she is in them. */
  alsoFor?: string[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isCurrent = [href, ...alsoFor].some(
    (section) => pathname === section || pathname.startsWith(`${section}/`),
  );
  return (
    <Link href={href} aria-current={isCurrent ? "page" : undefined}>
      {children}
    </Link>
  );
}
