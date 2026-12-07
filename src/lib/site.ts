import type { Section } from "@/modules/listings/domain";

/** Confirm every line of copy with the business before launch. */
export const site = {
  name: "Assets Xperts",
  tagline: "We manage commercial assets.",
  description:
    "Commercial property for lease and sale in Delhi NCR, owned or managed directly by Assets Xperts.",
  region: "Delhi NCR",
};

export const sections: Record<
  Section,
  { href: string; label: string; title: string; intro: string; empty: string }
> = {
  delivered: {
    href: "/delivered",
    label: "Delivered",
    title: "Delivered",
    intro: "Buildings we have taken to a completed lease or sale.",
    empty: "No completed work is published yet.",
  },
  lease: {
    href: "/lease",
    label: "For lease",
    title: "Available for lease",
    intro: "Commercial space you can take on rent, with the area and availability up front.",
    empty: "Nothing is open for lease that matches.",
  },
  sale: {
    href: "/sale",
    label: "For sale",
    title: "Available for sale",
    intro: "Commercial assets on offer to buyers and their advisers.",
    empty: "Nothing is open for sale that matches.",
  },
};
