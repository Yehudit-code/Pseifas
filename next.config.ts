import tls from "node:tls";
import type { NextConfig } from "next";

// Node on Windows does not use the OS certificate store unless this flag is
// set at process start. Supabase TLS then fails with
// UNABLE_TO_VERIFY_LEAF_SIGNATURE, and the auth client retries for ~30s.
const systemCaFlag = "--use-system-ca";
const nodeOptions = process.env.NODE_OPTIONS ?? "";
if (!nodeOptions.includes(systemCaFlag)) {
  process.env.NODE_OPTIONS = `${nodeOptions} ${systemCaFlag}`.trim();
}

const nodeTls = tls as typeof tls & {
  getCACertificates?(type: "default" | "system"): string[];
  setDefaultCACertificates?(certs: readonly string[]): void;
};

if (nodeTls.getCACertificates && nodeTls.setDefaultCACertificates) {
  const systemCerts = nodeTls.getCACertificates("system");
  if (systemCerts.length > 0) {
    nodeTls.setDefaultCACertificates([
      ...nodeTls.getCACertificates("default"),
      ...systemCerts,
    ]);
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
