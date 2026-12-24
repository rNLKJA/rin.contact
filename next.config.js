const path = require("path");

// Vercel env values pasted with their key ("NEXT_PUBLIC_X=value") or a trailing
// newline used to be inlined into the client bundle verbatim and rendered on the
// homepage. Clean every NEXT_PUBLIC_* value before Next inlines it; the
// components clean again at runtime through lib/public-env.js.
for (const key of Object.keys(process.env)) {
  if (!key.startsWith("NEXT_PUBLIC_")) continue;
  let v = String(process.env[key] ?? "").trim();
  if (v.startsWith(key)) v = v.slice(key.length).replace(/^\s*=\s*/, "");
  v = v.replace(/^(["'])(.*)\1$/s, "$2").trim();
  process.env[key] = v;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  poweredByHeader: false,

  i18n: {
    locales: ["en-AU", "zh-Hans"],
    defaultLocale: "en-AU",
  },

  images: {
    formats: ["image/avif", "image/webp"],
    // No remotePatterns: all logos/images are self-hosted under /public/images
    // (see components/sections/TimelineSection.jsx). Nothing routes through
    // next/image from a remote host today.
  },

  webpack: (config, { isServer }) => {
    config.resolve.alias.canvas = false;

    // Build the page index (⌘K palette, /info/site-map) at compile time: the
    // loader replaces lib/page-index.data.js with the index generated from the
    // site's pages and data. See scripts/page-index-loader.js.
    config.module.rules.push({
      test: /[\\/]lib[\\/]page-index\.data\.js$/,
      enforce: "pre",
      use: [path.resolve(__dirname, "scripts/page-index-loader.js")],
    });

    // The homepage's stylesheet goes into its own markup. See
    // components/home/v6/styles.data.js.
    config.module.rules.push({
      test: /[\\/]home[\\/]v6[\\/]styles\.data\.js$/,
      enforce: "pre",
      use: [path.resolve(__dirname, "scripts/inline-css-loader.js")],
    });

    // Drop Next.js's built-in polyfill-module from client bundles.
    // The module is a static pre-compiled file that patches String.trimStart/trimEnd,
    // Array.flat/flatMap/at, Object.fromEntries/hasOwn, Promise.finally, and URL.canParse
    // using inline feature detection. Our browserslist targets (Chrome ≥93, Firefox ≥92,
    // Safari ≥15.4, Edge ≥93) support all of these natively, so the implementations
    // are never executed — but they're always bundled (13 KiB). Replacing the module
    // with a no-op removes that dead weight from the main chunk entirely.
    if (!isServer) {
      const { NormalModuleReplacementPlugin } = require("webpack");
      config.plugins.push(
        new NormalModuleReplacementPlugin(
          /next[\\/]dist[\\/]build[\\/]polyfills[\\/]polyfill-module/,
          path.resolve(__dirname, "lib/noop.js")
        )
      );
    }

    return config;
  },

  reactStrictMode: true,

  // ── Redirects: legacy URLs → new subfolder structure ───────────────────────
  async redirects() {
    const moved = [
      ["coffee", "fun/coffee"],
      ["roast", "fun/roast"],
      ["spin", "fun/spin"],
      ["secret", "fun/secret"],
      ["matrix", "fun/matrix"],
      ["haiku", "fun/haiku"],
      ["art", "fun/art"],
      ["loading", "fun/loading"],
      ["void", "fun/void"],
      ["rickroll", "fun/rickroll"],
      ["inception", "fun/inception"],
      ["sudo", "fun/sudo"],
      ["error", "fun/error"],
      ["now", "info/now"],
      ["uses", "info/uses"],
      ["roadmap", "info/roadmap"],
      ["accessibility", "info/accessibility"],
      ["colophon", "info/colophon"],
      ["card", "tools/card"],
      ["404.404", "fun/float404"],
      // Short link for resumes and posts; the page lives under /projects.
      ["coursework", "projects/coursework"],
      // The clinical app write-up moved to /projects/moodist. i18n prefixes
      // these, so the /zh-Hans/ form redirects too.
      ["projects/moodq", "projects/moodist"],
      // The teaching page moved to /projects/classbro. i18n prefixes these.
      ["projects/teaching", "projects/classbro"],
    ];
    const redirects = moved.flatMap(([from, to]) => [
      { source: `/${from}`, destination: `/${to}`, permanent: true },
      { source: `/${from}/`, destination: `/${to}/`, permanent: true },
    ]);

    // /knowledge index → /skills?tab=notes (both locales). For old and outside
    // links only: a client-side navigation to /knowledge shows the error page,
    // so the site links to /skills/?tab=notes and check:career fails on an
    // href or Markdown link to any redirected path.
    redirects.push(
      { source: "/knowledge", destination: "/skills/?tab=notes", permanent: true },
      { source: "/knowledge/", destination: "/skills/?tab=notes", permanent: true }
    );

    return redirects;
  },

  // ── HTTP headers ──────────────────────────────────────────────────────────
  // Security headers → applied in all environments.
  // Cache headers → production ONLY — in dev these cause the browser to cache
  // stale HMR scripts across server restarts, triggering the Fast Refresh loop.
  async headers() {
    const isProd = process.env.NODE_ENV === "production";

    return [
      {
        // Security headers — always applied
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https:",
              "font-src 'self'",
              "connect-src 'self' https://api.emailjs.com https://wttr.in",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'none'",
            ].join("; "),
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          // Replaces deprecated X-XSS-Protection — blocks cross-origin object/embed injection
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
        ],
      },
      {
        source: "/sw\.js",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },

      // ── Cache headers — production builds only ──────────────────────────
      ...(isProd
        ? [
            {
              // Next.js content-hashed chunks — safe to cache forever
              source: "/_next/static/(.*)",
              headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
            },
            {
              // Images, fonts, icons
              source: "/(.*)\\.(ico|png|jpg|jpeg|svg|webp|woff2|woff|ttf|otf)",
              headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
            },
            {
              // Sitemap & robots — always fresh for crawlers
              source: "/(sitemap\\.xml|robots\\.txt)",
              headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=86400" }],
            },
          ]
        : []),
    ];
  },
};

module.exports = nextConfig;
