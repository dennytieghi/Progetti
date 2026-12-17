import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), web-share=(self)" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }, {
      // /pilota supplies its own per-response nonce policy.
      source: "/((?!pilota/?$).*)",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
      ],
    }];
  },
  experimental: {
    // Di default le Server Action rifiutano invii sopra 1 MB con un
    // errore grezzo che blocca la pagina: qualsiasi foto da telefono
    // lo superava. 8 MB lascia spazio al limite nostro di 5 MB
    // (lib/upload-limits.ts) più l'overhead del form, così i file
    // tra 5 e 8 MB ricevono il messaggio gentile dal server invece
    // del crash. Il form blocca comunque tutto già nel browser.
    serverActions: { bodySizeLimit: "8mb" },
  },
};

export default nextConfig;
