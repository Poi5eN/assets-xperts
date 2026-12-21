"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({
  href,
  children,
  onClick,
  tone = "dark",
}: {
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
  tone?: "light" | "dark";
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  const toneClasses =
    tone === "light"
      ? "text-white/90 hover:text-white aria-[current=page]:text-white aria-[current=page]:decoration-white"
      : "hover:text-teal aria-[current=page]:text-teal aria-[current=page]:decoration-teal";
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`${toneClasses} inline-flex min-h-11 items-center py-2 text-sm font-medium whitespace-nowrap transition-colors aria-[current=page]:font-semibold aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[6px]`}
    >
      {children}
    </Link>
  );
}
