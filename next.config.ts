import type { NextConfig } from "next";

// AtlasOps is deployed as its own Vercel project without a /atlasops base path,
// so a proxy rewrite would break its asset URLs. Redirect (temporarily) until
// the AtlasOps app sets NEXT_PUBLIC_BASE_PATH=/atlasops; then switch these to the
// rewrites described in the AtlasOps repo's docs/deployment.md.
const atlasOpsOrigin = "https://atlasops-utility-operational-intell.vercel.app";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/atlasops", destination: atlasOpsOrigin, permanent: false },
      { source: "/atlasops/:path*", destination: `${atlasOpsOrigin}/:path*`, permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/assets/cv/aditya-bholla-resume.pdf",
        headers: [
          {
            key: "Content-Disposition",
            value: 'attachment; filename="Aditya-Bholla-Resume.pdf"',
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
