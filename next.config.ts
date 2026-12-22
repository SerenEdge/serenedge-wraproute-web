import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // 90 is for the vehicle renders, which show compression in their smooth paint
  images: { qualities: [75, 90] },
  // A changed film gets a new number in its name
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [{ source: "/film/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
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
