import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // PGlite (Postgres em WebAssembly) só é usado no desenvolvimento local.
  serverExternalPackages: ["@electric-sql/pglite"],
  experimental: {
    // Sem lembretes de atualização para agentes no terminal nem bloco no AGENTS.md.
    // Atualizações do Next são decididas pelo dono do projeto (rode `npm audit` para conferir falhas).
    agentUpgrade: false,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
