export const contactCopy = {
  title: "Tell us what you need",
  titleBold: "and we will come back to you.",
} as const;

export const propertyCopy = {
  priceOnRequest: "Price on request",
  preLeasedBadge: "Pre-leased",
  enquiryTitle: (name: string) => `Interested in ${name}?`,
  enquiryLine: "Speak to our team directly. Every listing is owned or managed by Assets Xperts.",
} as const;
