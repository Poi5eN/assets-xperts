"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { navLinks } from "@/content/site";

import { NavLink } from "./nav-link";

export function MobileMenu({ transparent = false }: { transparent?: boolean }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className={`inline-flex size-11 items-center justify-center rounded-lg border transition-colors ${
          transparent
            ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
            : "border-line bg-paper text-ink hover:bg-sand"
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {open ? (
            <>
              <path d="M4 4l12 12" />
              <path d="M16 4L4 16" />
            </>
          ) : (
            <>
              <path d="M3 5h14" />
              <path d="M3 10h14" />
              <path d="M3 15h14" />
            </>
          )}
        </svg>
      </button>

      {open && (
        <div
          id="mobile-nav-drawer"
          className="border-line bg-paper fixed inset-x-0 top-[4.5rem] z-40 border-b px-5 py-4 shadow-lg"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <NavLink key={item.href} href={item.href} onClick={() => setOpen(false)}>
                {item.label}
              </NavLink>
            ))}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-3 w-full"
            >
              Enquire
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}
