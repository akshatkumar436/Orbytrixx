# Orbytrixx

Source code for **[www.orbytrixx.com](https://www.orbytrixx.com)**, the website of Orbytrixx.

Orbytrixx is a digital studio in Greater Noida, Uttar Pradesh, India, founded on 24 December 2025 by two engineers. We build websites and web apps, AI chatbots and voice assistants, and handle digital marketing for growing businesses in India and other countries.

- Website: [www.orbytrixx.com](https://www.orbytrixx.com)
- Start a project: [www.orbytrixx.com/contact](https://www.orbytrixx.com/contact)
- Email: contact@orbytrixx.com
- Phone: +91 74889 32243
- LinkedIn: [linkedin.com/company/144041057](https://www.linkedin.com/company/144041057/)

## Services

| Service | What it covers |
|---|---|
| [Web Development](https://www.orbytrixx.com/services#web-development) | Business websites, landing pages and web apps |
| [AI Assistants](https://www.orbytrixx.com/services#ai-assistants) | Chat and voice assistants that answer customers and take enquiries at any hour |
| [Digital Marketing](https://www.orbytrixx.com/services#digital-marketing) | Google and Meta ads, and SEO |
| [Video & AI Ads](https://www.orbytrixx.com/services#video-ai-ads) | Video editing and AI-generated ad creatives |
| [Graphic Design](https://www.orbytrixx.com/services#graphic-design) | Logos, brand identities and social media kits |
| [Data Analysis](https://www.orbytrixx.com/services#data-analysis) | GA4 and Mixpanel setup, dashboards and reports |
| [Martech Solutions](https://www.orbytrixx.com/services#martech-solutions) | CRM, marketing automation and tracking |

---

## For developers

Built with React 19, Vite, React Router, Framer Motion and Tailwind CSS, hosted on Vercel. Every page is pre-rendered to HTML at build time, so search engines and AI crawlers can read it without running JavaScript.

### Project structure

```
App.tsx               Routes, intro splash, page transitions, page meta
entry-server.tsx      Build-time renderer used to pre-render each page
components/           Navbar, footer, particle scenes, services and FAQ data, form helpers
pages/                Home, Services, About, WhyOrbytrixx, Careers, Contact, Privacy, NotFound
seo/routes.json       Title and description for every page
scripts/prerender.mjs Writes each page's HTML, structured data, sitemap.xml, llms.txt and 404.html
public/               Icons, social image, robots.txt, web manifest, images
vercel.json           Clean URLs, redirects, security headers, caching
```

### Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # type-check, build, pre-render every page into dist/
npm run preview
```

### Environment variables

| Name | Used for |
|---|---|
| `VITE_WEB3FORMS_KEY` | Web3Forms access key. Delivers the Contact and Careers forms to the team inbox. Set it in Vercel → Project → Settings → Environment Variables. |

### Adding a page

1. Create the component in `pages/` and add a `<Route>` in `App.tsx` (and to `pages` in `App.tsx` if it loads on demand).
2. Add its title and description to `seo/routes.json`. The sitemap and pre-rendered HTML pick it up automatically.

### Keep in place

- The `google-site-verification` meta tag in `index.html`: it keeps Google Search Console access.
- The inline script in `index.html` is allowed by a hash in `vercel.json`. If you change it, the build tells you the new hash to put there.
