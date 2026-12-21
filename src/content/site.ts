import type { Section } from "@/modules/listings/domain";

export const site = {
  name: "Assets Xperts",
  tagline: "We own, manage, lease and sell commercial buildings across Delhi NCR.",
  logoSrc: "/brand/assets-xperts-logo.svg",
  region: "Delhi NCR",
  description: "We own, manage, lease and sell commercial buildings across Delhi NCR.",
  footerLine: "We own, manage, lease and sell commercial buildings across Delhi NCR.",
  whatsappLabel: "Chat on WhatsApp",
  whatsappGeneralMessage:
    "Hi Assets Xperts, I found you on your website and would like to talk about commercial space.",
} as const;

export const holdingCopy = {
  title: "Assets Xperts. We manage commercial assets.",
  subtitle:
    "We manage, lease and sell commercial property in Delhi NCR. Our new website is on its way.",
} as const;

export const navLinks = [
  { href: "/about", label: "About" },
  { href: "/delivered", label: "Delivered" },
  { href: "/lease", label: "For lease" },
  { href: "/sale", label: "For sale" },
  { href: "/insights", label: "Insights" },
  { href: "/social", label: "Social media" },
] as const;

export const footerColumns = {
  explore: [
    { href: "/about", label: "About" },
    { href: "/delivered", label: "Delivered" },
    { href: "/lease", label: "For lease" },
    { href: "/sale", label: "For sale" },
  ],
  company: [
    { href: "/insights", label: "Insights" },
    { href: "/social", label: "Social media" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy" },
    { href: "/privacy#terms", label: "Terms" },
  ],
} as const;

export const sections: Record<
  Section,
  { href: string; label: string; title: string; intro: string; empty: string }
> = {
  delivered: {
    href: "/delivered",
    label: "Delivered",
    title: "Delivered",
    intro: "Properties we have leased, sold, asset managed, interiors delivered or fitted out.",
    empty: "No completed work is published yet.",
  },
  lease: {
    href: "/lease",
    label: "For lease",
    title: "Space for lease",
    intro: "Commercial space we own or manage across Delhi NCR. Every listing is direct.",
    empty: "New space coming soon. Tell us what you need.",
  },
  sale: {
    href: "/sale",
    label: "For sale",
    title: "Pre-leased assets for sale",
    intro:
      "Pre-leased commercial properties across Delhi NCR, offered directly or on the owner's authority.",
    empty: "No pre-leased commercial assets are on sale right now.",
  },
};

export function whatsappUrl(number: string | undefined, message: string): string | null {
  const digits = (number ?? "").replace(/[^\d]/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
