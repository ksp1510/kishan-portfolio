import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // The avatar's file name carries a version, so browsers can keep it.
  headers: async () => [
    {
      source: "/models/avatar.v1.glb",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
  ],
};

export default nextConfig;
