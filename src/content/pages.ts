export const aboutCopy = {
  title: "We manage",
  titleBold: "commercial assets.",
  body: "Assets Xperts works across the life of a commercial building: acquiring and upgrading it, leasing it with our broker network, managing operations for its owner, fitting it out for its occupier, and selling it once it is leased.",
  positioning:
    "We are not brokers. Brokers are our channel partners, and every property on our website is one we own directly or are authorised to manage under an owner MOU.",
  pillars: [
    {
      label: "Direct authority",
      detail: "Only owned or MOU-authorised commercial buildings appear on our site.",
    },
    {
      label: "Pre-leased sales",
      detail: "Buildings for sale carry active commercial tenants.",
    },
    {
      label: "Broker-friendly",
      detail: "Clear floor specs, single-point viewings and straightforward closures.",
    },
  ],
  faqTitle: "Common questions",
  faqs: [
    {
      q: "Are you property brokers?",
      a: "No. We are commercial asset managers. Brokers are our channel partners who bring occupiers and buyers to our buildings.",
    },
    {
      q: "Do you list residential property?",
      a: "No. Assets Xperts works exclusively with commercial real estate: offices, retail spaces and industrial warehouses.",
    },
    {
      q: "Whose properties appear on your website?",
      a: "Only properties we own directly or are authorised to manage and lease under a signed owner MOU.",
    },
    {
      q: "Why are only pre-leased assets offered for sale?",
      a: "We lease and stabilize buildings first, then offer operating, income-producing properties to investors.",
    },
    {
      q: "Can brokers work with you?",
      a: "Yes. Leasing brokers, sale-purchase brokers and firms handling both are welcome on all active buildings.",
    },
    {
      q: "Do you handle interiors?",
      a: "Yes. Through our interiors partners, we manage workspace design and build fit-outs around incoming occupiers.",
    },
  ],
} as const;

export const contactCopy = {
  title: "Talk to",
  titleBold: "our team",
  line: "Tell us what you need. Share the area, micro-market and timing if you know them.",
  audiences: [
    {
      title: "Occupiers",
      body: "Request floor plans, inspect ready spaces or discuss fit-outs.",
    },
    {
      title: "Brokers",
      body: "Book client viewings on direct, owner-authorised inventory.",
    },
    {
      title: "Owners & investors",
      body: "Discuss a management MOU or explore pre-leased buildings.",
    },
  ],
} as const;

export const propertyCopy = {
  priceOnRequest: "Price on request",
  preLeasedBadge: "Pre-leased",
  enquiryTitle: (name: string) => `Interested in ${name}?`,
  enquiryLine: "Speak to our team directly. Every listing is owned or managed by Assets Xperts.",
} as const;
