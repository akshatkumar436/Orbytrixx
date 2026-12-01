# 🚀 Orbytrixx – Official Website

**Designed to Build. Built to Scale.**

This repository contains the source code for the official website of **Orbytrixx**, a service-based technology company focused on building high-performance digital solutions with clarity, precision, and long-term scalability.

---

## 🏢 About Orbytrixx

Orbytrixx is a service-based technology company founded on **24 December 2025** in **India** by two engineers.

We specialize in delivering:

- Web Development  
- Autonomous AI Systems  
- Digital Marketing  
- Video & AI Advertising  

Every system we build is engineered for performance, maintainability, and future growth.

---

## ✨ Project Overview

This project includes:

- Modern responsive landing pages  
- Service showcase with animated cards  
- Dedicated Connect and Careers forms  
- Customer showcase section  
- Smooth animations using Framer Motion  
- Clean routing using React Router  

The website is built as a **Single Page Application (SPA)** with a focus on:

- Performance  
- Clean UI  
- Scalable structure  
- Professional enterprise-grade design  

---

## 🛠️ Tech Stack

- **React** – Frontend framework  
- **React Router DOM** – Client-side routing  
- **Framer Motion** – Animations  
- **Tailwind CSS** – Styling  
- **Lucide Icons** – Icon system  

---

## 📂 Project Structure


```
App.tsx               Routes (clean URLs via BrowserRouter), intro splash, page meta
components/           Navbar, Footer, forms helpers, country code picker, page-meta hook
pages/                Home, Services, About, WhyOrbytrixx, Careers, Contact, Privacy, NotFound
seo/routes.json       Title + description for every page (used at build time and in the browser)
scripts/prerender-meta.mjs  Writes about.html, contact.html… with per-page meta, plus 404.html
public/               favicon, OG image, robots.txt, sitemap.xml, web manifest, images
vercel.json           Clean URLs, security headers, asset caching
```

## 🧑‍💻 Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # type-check + production build into dist/
npm run preview
```

### Environment variables

| Name | Used for |
|---|---|
| `VITE_WEB3FORMS_KEY` | Web3Forms access key — delivers both the Contact and Careers forms to the team inbox. Set it in Vercel → Project → Settings → Environment Variables. |

### Adding a page

1. Create the component in `pages/` and add a `<Route>` in `App.tsx`.
2. Add its title/description to `seo/routes.json`.
3. Add the URL to `public/sitemap.xml`.
