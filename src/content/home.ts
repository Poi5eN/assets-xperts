export const homeCopy = {
  hero: {
    headlineLight: "Commercial assets,",
    headlineBold: "managed to perform.",
    support:
      "We own, manage, lease and sell commercial buildings across Delhi NCR — partnering with brokers to place the right occupier in every space.",
    primaryCta: { label: "See available space", href: "/lease" },
    secondaryCta: { label: "Have a building? Talk to us", href: "/contact" },
    scrollCue: "See available buildings",
  },
  audiences: [
    {
      title: "Looking for space",
      body: "Offices, retail floors and logistics space ready for immediate lease.",
      cta: "See space for lease",
      href: "/lease",
      image: "/images/commercial/office-interior-1.jpg",
    },
    {
      title: "Brokers",
      body: "Direct inventory you can show your clients with confidence.",
      cta: "Work with us",
      href: "/contact",
      image: "/images/commercial/meeting-room.jpg",
    },
    {
      title: "Owners & investors",
      body: "Hand us your building under an MOU, or buy a pre-leased asset.",
      cta: "See pre-leased sales",
      href: "/sale",
      image: "/images/commercial/campus-building.jpg",
    },
    {
      title: "Interiors partners",
      body: "Architects and design-and-build contractors fitting out occupier floors.",
      cta: "Get in touch",
      href: "/contact",
      image: "/images/commercial/workspace-design.jpg",
    },
  ],
  available: {
    title: "Available",
    boldSuffix: "now",
    subtitle: "Direct commercial spaces ready for inspection across Delhi NCR.",
    viewAll: "View all properties",
  },
  services: {
    title: "What",
    boldSuffix: "we do",
    subtitle: "From acquiring and preparing buildings to leasing, interiors and pre-leased sales.",
    items: [
      {
        title: "Acquire & upgrade",
        body: "We buy commercial buildings, upgrade common areas and building services, and prepare them for incoming occupiers.",
      },
      {
        title: "Lease & manage",
        body: "Owners authorise us via MOU to manage and lease their building — we handle broker outreach, viewings, negotiation and daily upkeep.",
      },
      {
        title: "Sell pre-leased assets",
        body: "Once a building is leased and running smoothly, we offer the income-producing asset to investors.",
      },
      {
        title: "Interiors, design & build",
        body: "We coordinate workspace design and turnkey fit-outs tailored around each tenant's team size and move-in date.",
      },
    ],
  },
  ownerSteps: {
    title: "How it works",
    boldSuffix: "for owners",
    subtitle: "Four steps from building review to steady rental income.",
    ctaLabel: "Discuss your building",
    ctaHref: "/contact",
    stages: [
      {
        stage: "Share building brief",
        body: "Tell us about your building, floor sizes and leasing goals.",
        milestone: "Initial portfolio fit check",
      },
      {
        stage: "Inspect & sign MOU",
        body: "We inspect the property and agree an MOU while you keep full ownership.",
        milestone: "You retain full title",
      },
      {
        stage: "Prepare & lease",
        body: "We prepare the space, bring brokers through and handle lease negotiations.",
        milestone: "Broker network activation",
      },
      {
        stage: "Ongoing asset care",
        body: "You receive a leased, managed asset with regular updates.",
        milestone: "Steady income & reporting",
      },
    ],
    steps: [
      "Tell us about your building, floor sizes and leasing goals.",
      "We inspect the property and agree an MOU while you keep full ownership.",
      "We prepare the space, bring brokers through and handle lease negotiations.",
      "You receive a leased, managed asset with regular updates.",
    ],
  },
  delivered: {
    title: "Recently",
    boldSuffix: "delivered",
    line: "Buildings we have leased, sold, managed or fitted out for occupiers.",
  },
  insights: {
    title: "Today in",
    boldSuffix: "real estate",
    line: "Commercial property and policy news in brief, with links to the full story.",
    link: "All insights",
  },
  contactBand: {
    title: "Looking for commercial space or a partner to manage your building?",
    primaryCta: "Speak to our team",
  },
} as const;
