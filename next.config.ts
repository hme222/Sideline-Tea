import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The style guide is a static page in public/design-system. This gives it a clean address.
  async rewrites() {
    return [{ source: "/design-system", destination: "/design-system/index.html" }];
  },
};

export default nextConfig;
