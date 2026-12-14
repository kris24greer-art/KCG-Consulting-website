export type CoreTierId = 'tier1' | 'tier2';
export type AddonId = 'aiConcierge' | 'crmHub';
export type SimulatorNicheId = 'trades' | 'auto' | 'tax' | 'clinic';

export interface SimulatorScenario {
  id: SimulatorNicheId;
  label: string;
  defaultBusinessName: string;
  callerName: string;
  missedContext: string;
  autoTextTemplate: string;
  callerReply: string;
  ownerAlert: string;
  reviewTemplate: string;
}

export interface BeforeAfterCase {
  id: string;
  title: string;
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  caption: string;
}

export interface LiveDemoLink {
  id: string;
  niche: string;
  title: string;
  description: string;
  url: string;
  imageSrc: string;
  imageAlt: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface PricingSelectionTransfer {
  mode: 'core' | 'overhaul';
  label: string;
  summaryLine: string;
  contract6MoValue: number;
}

export interface OwnerHubLeadPreview {
  id: string;
  businessName: string;
  ownerName: string;
  phone?: string;
  email?: string;
  planLabel: string;
  inquiry?: 'demo' | 'audit';
  notes?: string;
  stage: string;
  contractValue6Mo: number;
  submittedAt: string;
}

export interface AgentPrefillData {
  name?: string;
  phone?: string;
  email?: string;
  serviceType?: string;
  notes?: string;
}

// Flip to false when ready to remove the Founding $500-off setup rate.
export const FOUNDING_DISCOUNT_ACTIVE = true;

export const STUDIO = {
  name: 'KCG Consulting',
  founder: 'Kris Greer',
  region: 'Southern Oregon',
  phoneDisplay: '(541) 414-5546',
  phoneHref: 'tel:+15414145546',
  email: 'Kris@kcgconsultingor.com',
  emailHref: 'mailto:Kris@kcgconsultingor.com',
  hours: 'Mon to Fri · 8:30 AM to 6:00 PM PT',
  heroImageSrc: '/images/hero-studio.webp',
  founderPhotoSrc: '/images/kris-greer.webp',
  workerEndpoint: 'https://kcg-agent.kris24greer.workers.dev',
  hubWorkerUrl: '',
  web3formsEndpoint: 'https://api.web3forms.com/submit',
  web3formsAccessKey: '4993c78a-49a4-4805-b093-4295218be7e1',
  ownerHubUrl: '/owner-hub/',
  ownerPinSalt: 'kcg-owner-hub-pin-v2:',
  ownerPinHash: 'b70d3bff6ce366586c72175e5e5751994ea77860fba57ce9841961b4ce3c5ef8',
  foundingDiscount: 500,
  foundingSpotsTotal: 5,
  foundingSpotsClaimed: 3,
  initialCommitmentMonths: 6,
} as const;

export const CONCIERGE_KNOWLEDGE = `
Business: KCG Consulting (Founder: Kris Greer, Southern Oregon). Phone/Text: (541) 414-5546. Email: Kris@kcgconsultingor.com. Hours: Mon to Fri, 8:30 AM to 6:00 PM PT.
Core Plans:
- Tier 1 (Pro Website & Care): $149/mo. Setup: $995 standard ($495 Founding Local Partner rate, $500 off for first 5 partners). Custom 3 to 5 page mobile-first site, managed SSL hosting, Google Business Profile link, clean quote form, up to 2 minor updates/mo.
- Tier 2 (Website + 60-Sec Lead Engine, Most Popular): $349/mo. Setup: $1,495 standard ($995 Founding rate). Custom 5 to 8 page site, up to 4 updates/mo, 60-second automated missed-call & web-form SMS text-back in client's business name, instant owner cell alerts, automated 1-tap Google review links, and dormant lead follow-up.
Optional Power Add-Ons (bolt onto Tier 1 or Tier 2 anytime):
- Built-In Website AI Concierge: $400 setup + $99/mo flat rate (no per-chat fees). 24/7 digital front-desk helper trained on services, hours, and FAQs.
- Connected Business CRM Hub: $500 setup + $149/mo. Clean 5-stage pipeline wired to web forms, missed calls, and AI concierge; includes contact import & 30-min walkthrough.
- Tier 2 Smart Bundle: Combine Tier 2 + AI Concierge + Connected CRM for $549/mo total (saves $48/mo vs $597/mo separately; setup $1,895 Founding / $2,395 standard).
Tier 3 (Full Business Suite Overhaul): Starting at $3,495 setup ($2,995 with local credit, 50% kickoff / 50% launch) + starting at $895/mo. 30 to 45 day phased rollout including Tier 2 + AI Concierge + CRM + digital intake/estimate templates, quote revival, Stripe/Square auto-pay invoicing, 1-page staff cheat sheets, and monthly 30-min strategy call. Offer a Free 15-Min Systems Audit.
Unified Terms: 100% client ownership of domain, logo, and photos Day 1. Simple 6-month initial term on core plans, then month-to-month with 30 days notice. No daytime AI voice robots on phone lines. Most Tier 1 and Tier 2 sites launch in 5 to 7 business days.
`.trim();

export const HERO_PROOF_POINTS = [
  { metric: 'Under 60s', label: 'Automatic missed-call text-back' },
  { metric: '100%', label: 'Domain & brand ownership Day 1' },
  { metric: '5 to 7 days', label: 'Average launch from kickoff' },
] as const;

export const CORE_TIERS: Record<
  CoreTierId,
  {
    id: CoreTierId;
    tag: string;
    name: string;
    shortName: string;
    standardSetup: number;
    foundingSetup: number;
    monthlyRate: number;
    tagline: string;
    highlights: string[];
  }
> = {
  tier1: {
    id: 'tier1',
    tag: 'Tier 1 · Foundation',
    name: 'Pro Website & Care',
    shortName: 'Tier 1: Pro Website & Care',
    standardSetup: 995,
    foundingSetup: 495,
    monthlyRate: 149,
    tagline: 'For owners replacing a dated, slow, or missing website.',
    highlights: [
      '3 to 5 page custom mobile-first design',
      'Managed high-speed SSL hosting & Google link',
      'Clean quote form delivered straight to your inbox',
      'Up to 2 minor site updates every month',
    ],
  },
  tier2: {
    id: 'tier2',
    tag: 'Tier 2 · Most popular',
    name: 'Website + 60-Sec Lead Engine',
    shortName: 'Tier 2: Website + 60-Sec Lead Engine',
    standardSetup: 1495,
    foundingSetup: 995,
    monthlyRate: 349,
    tagline: 'For busy teams losing calls on jobs and growing 5-star reviews.',
    highlights: [
      '5 to 8 page bespoke website with up to 4 updates/mo',
      '60-second missed-call & web-form text-back in your name',
      'Instant cell alerts with caller name and job details',
      'Automated 1-tap Google review links & lead check-ins',
    ],
  },
};

export const POWER_ADDONS: Record<
  AddonId,
  {
    id: AddonId;
    name: string;
    setupFee: number;
    monthlyRate: number;
    summary: string;
  }
> = {
  aiConcierge: {
    id: 'aiConcierge',
    name: 'Built-In Website AI Concierge',
    setupFee: 400,
    monthlyRate: 99,
    summary:
      '24/7 digital front-desk helper trained on your services, hours, and FAQs. Answers questions and sends warm lead summaries straight to your phone. Flat rate, zero per-chat fees.',
  },
  crmHub: {
    id: 'crmHub',
    name: 'Connected Business CRM Hub',
    setupFee: 500,
    monthlyRate: 149,
    summary:
      'Clean 5-stage pipeline wired to your forms, missed calls, and AI concierge so open estimates never get lost. Includes contact import & a 30-min walkthrough.',
  },
};

export const SMART_BUNDLE = {
  monthlyTotal: 549,
  separateMonthly: 597,
  monthlySavings: 48,
} as const;

export const TIER3_OVERHAUL = {
  tag: 'Tier 3 · Full modernization',
  name: 'Full Business Suite Overhaul',
  monthlyStart: 895,
  setupStart: 3495,
  setupWithCredit: 2995,
  tagline: '30 to 45 day phased rollout to modernize your entire front & back office.',
  highlights: [
    'Includes Tier 2 site, 60-sec text-back, AI Concierge & Connected CRM',
    'Paper forms and estimates converted into clean digital intake',
    'Automated quote revival & Stripe/Square auto-pay invoicing',
    '1-page staff cheat sheets & monthly 30-min strategy call with Kris',
  ],
  ctaLabel: 'Book free 15-min audit',
} as const;

export const PLAIN_TERMS = [
  {
    title: '100% domain ownership',
    detail: 'Your domain, logo, and photos always stay in your name.',
  },
  {
    title: 'Simple 6-month term',
    detail: 'Initial 6-month term on core plans, then month-to-month.',
  },
  {
    title: 'No daytime voice robots',
    detail: 'Natural text-back and web concierge, backed by direct local support.',
  },
] as const;

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'trades',
    label: 'Trades & HVAC',
    defaultBusinessName: 'Table Rock Heating & Cooling',
    callerName: 'Sarah M.',
    missedContext: 'Your tech is on an install and misses an urgent no-heat call.',
    autoTextTemplate:
      'Hi! Sorry we missed your call at {{BIZ}}. We are on a job right now. Text your address and issue so we can get you on the schedule today.',
    callerReply: 'Heat pump stopped blowing warm air. Any openings this afternoon?',
    ownerAlert: 'Hot lead: Sarah M. needs same-day heat pump repair. Engaged via 60-sec SMS.',
    reviewTemplate:
      'Thanks for trusting {{BIZ}} today, Sarah! Tap here if you have 15 seconds to leave a quick Google review.',
  },
  {
    id: 'auto',
    label: 'Auto & detail',
    defaultBusinessName: 'Apex Auto & Ceramic',
    callerName: 'Devon R.',
    missedContext: 'You are polishing a truck in the bay and cannot grab the phone.',
    autoTextTemplate:
      'Hey! Sorry we missed your call at {{BIZ}}. We are hands-on in the bay right now. Reply with your vehicle year/model and what you are looking for!',
    callerReply: '2025 F-250 crew cab. Looking at 5-year ceramic coating and front PPF.',
    ownerAlert: 'High-ticket lead: Devon R. asking about 2025 F-250 ceramic + PPF.',
    reviewTemplate:
      'Appreciate you bringing the F-250 by {{BIZ}}, Devon! Here is a 1-tap link for a quick Google review.',
  },
  {
    id: 'tax',
    label: 'Tax & CPA',
    defaultBusinessName: 'Alder & Mercer CPAs',
    callerName: 'Mark T.',
    missedContext: 'You are in a client planning session when a new business owner calls.',
    autoTextTemplate:
      'Hello from {{BIZ}}. We are with a client and did not want to leave you hanging. Reply with your question or tap to book a 20-min intro call.',
    callerReply: 'Looking for an Oregon CPA for our 12-person S-Corp before Q1 filing.',
    ownerAlert: 'New business inquiry: Mark T. seeking S-Corp tax & accounting partner.',
    reviewTemplate:
      'Thank you for working with {{BIZ}} this season, Mark. We would be grateful for a brief Google review.',
  },
  {
    id: 'clinic',
    label: 'Offices & clinics',
    defaultBusinessName: 'Cascade Valley Insurance',
    callerName: 'Elena K.',
    missedContext: 'Your team is wrapping up a policy review when a quote call rings.',
    autoTextTemplate:
      'Hi! Sorry we missed your call at {{BIZ}}. Reply with whether you need home, auto, or commercial coverage and our team will follow right up.',
    callerReply: 'Moving into the valley next month and need home plus two vehicles quoted.',
    ownerAlert: 'New bundle inquiry: Elena K. requesting home + 2-vehicle insurance quote.',
    reviewTemplate:
      'Welcome to the area, Elena! If {{BIZ}} made switching easy, we would love a quick Google review.',
  },
];

export const BEFORE_AFTER_CASES: BeforeAfterCase[] = [
  {
    id: 'agency-redesign',
    title: 'Independent insurance agency',
    beforeSrc: '/images/ba-agency-before.webp',
    afterSrc: '/images/ba-agency-after.webp',
    beforeAlt: 'Dated local insurance agency website before KCG Consulting redesign',
    afterAlt: 'Redesigned Cascade Valley Insurance demo website by KCG Consulting with calm editorial layout and AI concierge',
    caption:
      'Local agency transformation: from a dated header banner and hard-to-scan layout to clear trust signals, fast quote intake, and a 24/7 concierge.',
  },
  {
    id: 'auto-detail',
    title: 'Auto detailing studio',
    beforeSrc: '/images/ba-detail-before.webp',
    afterSrc: '/images/ba-detail-after.webp',
    beforeAlt: 'Dated desktop-only automotive shop website before KCG Consulting redesign',
    afterAlt: 'Modern dark-mode KCG Consulting detailing studio website on desktop and mobile',
    caption:
      'From a cluttered pinch-to-zoom template to a high-contrast mobile studio built to convert.',
  },
];

export const LIVE_DEMO_LINKS: LiveDemoLink[] = [
  {
    id: 'demo-auto',
    niche: 'Visual craft studio',
    title: 'Apex Motorworks',
    description: 'Dark architectural layout with interactive coverage map and live quote flow.',
    url: 'https://apex-auto-demo-site.kris24greer.workers.dev/',
    imageSrc: '/images/demo-apex.webp',
    imageAlt: 'Live screenshot of Apex Motorworks obsidian automotive detailing demo website',
  },
  {
    id: 'demo-tax',
    niche: 'Advisory & CPA practice',
    title: 'Alder & Mercer CPAs',
    description: 'Calm editorial practice design with transparent fees and interactive client vault.',
    url: 'https://tax-demo.kris24greer.workers.dev/',
    imageSrc: '/images/demo-tax.webp',
    imageAlt: 'Live screenshot of Alder and Mercer CPAs calm editorial demo website',
  },
  {
    id: 'demo-insurance',
    niche: 'Independent agency',
    title: 'Cascade Valley Insurance',
    description: 'Full multi-carrier agency build with policyholder portal, wildfire guide, and AI concierge.',
    url: '/demos/cascade-insurance/',
    imageSrc: '/images/demo-agency.webp',
    imageAlt: 'Live screenshot of Cascade Valley Insurance independent agency demo website with AI concierge',
  },
];

/* Zero overlap with the 4 Plain Terms listed directly under Pricing */
export const FAQ_ITEMS: FaqEntry[] = [
  {
    question: 'How fast does a new website go live?',
    answer:
      'Most Tier 1 and Tier 2 sites launch within 5 to 7 business days once we have your logo, photos, and business details. US carrier A2P 10DLC SMS registration for Tier 2 typically clears in 5 to 14 business days. Tier 3 Full Suite Overhauls roll out in clean phases over 30 to 45 days.',
  },
  {
    question: 'I already have a website. Will I lose my Google rankings?',
    answer:
      'No. We handle a clean domain cutover with proper redirects and link your Google Business Profile directly so your existing local search history stays intact while mobile load speed improves immediately.',
  },
  {
    question: 'Can I start simple and add the AI Concierge or CRM later?',
    answer:
      'Yes. Both optional add-ons bolt cleanly onto Tier 1 or Tier 2 either at launch or whenever you are ready. Pairing both with Tier 2 automatically unlocks the $549/mo Smart Bundle rate.',
  },
  {
    question: 'I am not tech-savvy. Will I have to manage dashboards or code?',
    answer:
      'Never. You do not have to log into software to update your site. Text Kris a new photo, updated hours, or seasonal special and it is handled inside your monthly plan.',
  },
];

export const OWNER_HUB_SEED_LEADS: OwnerHubLeadPreview[] = [
  {
    id: 'crm-1',
    businessName: 'Bear Creek Collision & Glass',
    ownerName: 'Derrick Holloway',
    planLabel: 'Tier 2 Smart Bundle ($549/mo)',
    stage: 'Proposal Sent',
    contractValue6Mo: 5189,
    submittedAt: 'Active pipeline',
  },
  {
    id: 'crm-2',
    businessName: 'Applegate Electric & Solar',
    ownerName: 'Hannah Brooks',
    planLabel: 'Tier 2 + 60-Sec Engine ($349/mo)',
    stage: 'Demo Sent',
    contractValue6Mo: 3089,
    submittedAt: 'Follow-up today',
  },
  {
    id: 'crm-3',
    businessName: 'Crater View Family Insurance',
    ownerName: 'Greg Halvorsen',
    planLabel: 'Tier 1 + AI Concierge ($248/mo)',
    stage: 'Onboarding',
    contractValue6Mo: 2383,
    submittedAt: 'Ready to launch',
  },
];
