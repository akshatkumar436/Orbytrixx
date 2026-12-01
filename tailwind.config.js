/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './App.tsx', './index.tsx', './components/**/*.{ts,tsx}', './pages/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Sora: geometric, built for technology brands; its round forms echo
        // the orbit mark. One family for everything. Type roles: index.css.
        sans: ['Sora Variable', 'Sora', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          bg: '#0A0F1E', // page ground (ink)
          panel: '#0F1628', // raised surfaces: forms, case study
          line: '#1D2740', // hairlines and borders
          text: '#EEF2F8', // primary text (paper)
          secondary: '#9BA7B9', // supporting text, 7:1 on bg
          muted: '#7A879E', // metadata only, 5.2:1 on bg
          primary: '#3B82F6', // orbit blue: actions
          hover: '#2F6FE0',
          link: '#6AA6FF', // inline links on dark, 7:1 on bg
          action: '#2563EB', // solid button fill: white text on it is 5.2:1
          'action-hover': '#1D4ED8',
        },
      },
      maxWidth: {
        prose: '62ch',
      },
    },
  },
  plugins: [],
};
