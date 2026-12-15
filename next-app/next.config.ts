import type { NextConfig } from "next"
import path from "node:path"

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd(), ".."),
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/**" }] },
  webpack(config) {
    // The landing UI is shared from ../src. Vercel/pnpm may install dependencies
    // in this app or at the repository root, so include both locations.
    config.resolve.modules = [
      path.resolve(process.cwd(), "node_modules"),
      path.resolve(process.cwd(), "..", "node_modules"),
      ...(config.resolve.modules ?? []),
    ]
    return config
  },
}

export default nextConfig
