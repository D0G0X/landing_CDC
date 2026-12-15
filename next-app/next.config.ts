import type { NextConfig } from "next"
import path from "node:path"

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd(), ".."),
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/**" }] },
  webpack(config) {
    // The landing UI is shared from ../src. Resolve its packages from this app's
    // installed dependencies because Vercel builds with next-app as its root.
    config.resolve.modules = [path.resolve(process.cwd(), "node_modules"), ...(config.resolve.modules ?? [])]
    return config
  },
}

export default nextConfig
