import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// CSP without nonces, on purpose (2026-12-10, Next 16.4.6): a nonce forces
// every page into dynamic rendering, and this site is fully static. Next's
// inline bootstrap scripts and the next-themes no-flash script therefore
// need 'unsafe-inline'. The page loads nothing from another origin, so every
// fetch directive stays on 'self'. Styles need 'unsafe-inline' for motion
// transforms and the theme toggle's injected <style>. Dev only: React needs
// 'unsafe-eval', and upgrade-insecure-requests would break http://localhost.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

// HSTS is not set here: Vercel already sends
// `strict-transport-security: max-age=63072000` (checked 2026-12-10).
const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
