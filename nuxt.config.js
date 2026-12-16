export default defineNuxtConfig({
  compatibilityDate: "2026-09-01",
  modules: ["@nuxtjs/tailwindcss", "@nuxtjs/seo"],
  css: ["~/assets/site.css"],
  devtools: { enabled: false },
  site: {
    name: "Hypn’Odyssée Bien naître",
    defaultLocale: "fr",
    url: process.env.NUXT_SITE_URL || "https://hypnodyssee.fr",
  },
  aiReady: { enabled: false },
  ogImage: { enabled: false },
  schemaOrg: {
    identity: {
      type: "LocalBusiness",
      name: "Hypn’Odyssée Bien naître",
      logo: "/images/sceau.webp",
      sameAs: ["https://www.instagram.com/hypnodyssee.biennaitre/"],
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: "fr" },
      link: [{ rel: "icon", href: "/images/sceau.webp" }],
    },
  },
  routeRules: {
    "/**": {
      headers: {
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy":
          "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
      },
    },
  },
  runtimeConfig: { resendApiKey: "", contactFrom: "", contactTo: "" },
});
