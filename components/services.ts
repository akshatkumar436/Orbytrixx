// Single source for the service list: used by Home, Services and the footer.

export interface Service {
  slug: string;
  title: string;
  /** One line for lists (Home, footer). */
  summary: string;
  /** Short paragraph for the Services page. */
  desc: string;
  deliver: string[];
  capabilities: string[];
  idealFor: string[];
}

export const services: Service[] = [
  {
    slug: 'web-development',
    title: 'Web Development',
    summary: 'Fast, responsive websites and web apps that are easy to keep up to date.',
    desc: 'We design and build business websites, landing pages and web apps. Pages load quickly, work on every screen size, and sit on a clean structure that is easy to extend later.',
    deliver: [
      'Fast-loading websites and landing pages',
      'Layouts that work on phones, tablets and desktops',
      'Clean, maintainable front-end code',
      'Interactive elements where they help visitors',
      'Works in every current browser',
    ],
    capabilities: ['Accurate build of the approved design', 'Performance tuning', 'Interactive UI components', 'Code that is easy to extend'],
    idealFor: ['Business websites', 'Landing pages and brand sites', 'Product and portfolio sites', 'Rebuilding or speeding up an existing site'],
  },
  {
    slug: 'ai-assistants',
    title: 'AI Assistants',
    summary: 'Chat and voice assistants that answer customers and handle enquiries at any hour.',
    desc: 'We build AI assistants that talk to your customers by text or voice. They answer common questions, qualify leads and take appointment requests at any hour, so your team spends less time on repeat conversations.',
    deliver: [
      'Assistants that talk with customers by text or voice',
      'Instant, accurate replies to common questions',
      'Available 24 hours a day, every day',
    ],
    capabilities: ['Conversation design', 'Automated reply logic', 'Voice and text interfaces', 'Real-time responses'],
    idealFor: ['Customer support', 'Lead qualification', 'Appointment and enquiry handling', 'Website assistants'],
  },
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    summary: 'Google and Meta ads plus SEO, with results you can track.',
    desc: 'We run targeted ad campaigns and improve how your business shows up in search: reach the right people, bring in good leads, and report the results clearly so you can see what is working.',
    deliver: [
      'Ad campaigns on Google, Facebook and Instagram',
      'Search engine optimisation (SEO)',
      'Ongoing monitoring and tuning of each campaign',
    ],
    capabilities: ['Google Ads management', 'Meta Ads (Facebook and Instagram)', 'Search engine optimisation', 'Audience targeting', 'Performance reporting'],
    idealFor: ['Getting more leads and customers', 'Being found online', 'Promoting a product or service', 'Local and online-first businesses'],
  },
  {
    slug: 'video-ai-ads',
    title: 'Video & AI Ads',
    summary: 'Edited videos and AI-generated ad creatives for your site, reels and campaigns.',
    desc: 'We edit videos and produce AI-assisted ad creatives in the formats each platform needs, each one cut to match your brand and the goal of the campaign.',
    deliver: [
      'Video editing with clean, polished results',
      'AI-generated ad creatives in several variations',
      'Exports ready for your website and ad platforms',
    ],
    capabilities: ['Video editing and enhancement', 'AI ad creative generation', 'Motion graphics', 'Audio clean-up', 'Exports for web and ads'],
    idealFor: ['Brand and promo videos', 'Website hero and background videos', 'Ad campaigns', 'Social media ads and reels', 'Product launch videos'],
  },
  {
    slug: 'graphic-design',
    title: 'Graphic Design',
    summary: 'Logos, brand identities and social media kits that stay consistent everywhere.',
    desc: 'We design brand identities and the material that carries them: logos, colour and type systems, social media kits and marketing collateral, consistent across every channel.',
    deliver: ['Brand identity and visual systems', 'Marketing and social media kits', 'Vector illustrations and assets'],
    capabilities: ['Brand identity design', 'Social media visual sets', 'High-resolution artwork', 'Marketing collateral'],
    idealFor: ['New brand launches', 'Social media campaigns', 'Internal communications', 'Brand refreshes'],
  },
  {
    slug: 'data-analysis',
    title: 'Data Analysis',
    summary: 'GA4 and Mixpanel setup, dashboards and reports on what your customers do.',
    desc: 'We set up tracking and build dashboards that show how your business is doing: where visitors come from, what they do, where they drop off, and where operations could run better.',
    deliver: ['Live dashboards and regular reports', 'Behaviour tracking and heatmaps', 'Forecasts to support decisions'],
    capabilities: ['Mixpanel and GA4 setup', 'Custom data pipelines (ETL)', 'Behavioural analysis', 'Predictive modelling'],
    idealFor: ['Founders and decision makers', 'Product and growth managers', 'Operations teams', 'Data-heavy businesses'],
  },
  {
    slug: 'martech-solutions',
    title: 'Martech Solutions',
    summary: 'CRM, marketing automation and tracking, connected into one setup.',
    desc: 'We connect your CRM, email and ad tools so customer data lives in one place, follow-ups run automatically, and you can see which channels bring in sales.',
    deliver: ['CRM and marketing automation setup', 'Cross-channel tracking and attribution', 'A marketing stack that grows with you'],
    capabilities: ['Custom data schemas', 'Syncing data between tools', 'Modular integrations', 'Automated campaign workflows'],
    idealFor: ['Growing startups', 'E-commerce stores', 'Data-driven marketing teams', 'Long sales cycles'],
  },
];

/** Old slugs that existing links may still use. */
const LEGACY_SLUGS: Record<string, string> = {
  'graphic-designing': 'graphic-design',
  'autonomous-ai': 'ai-assistants',
};

/** Accepts current slugs plus older ones from previous versions of the site. */
export function findServiceIndex(slug: string | null | undefined): number {
  if (!slug) return -1;
  const normalised = LEGACY_SLUGS[slug] ?? slug;
  return services.findIndex((s) => s.slug === normalised);
}
