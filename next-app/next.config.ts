import type { NextConfig } from "next"
import path from "node:path"

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd(), ".."),
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/**" }] },
  webpack(config) {
    // The landing UI is shared from ../src. Vercel/pnpm may install dependencies
    // in this app or at the repository root, so include both locations.
    const appNodeModules = path.resolve(process.cwd(), "node_modules")
    config.resolve.modules = [
      appNodeModules,
      path.resolve(process.cwd(), "..", "node_modules"),
      ...(config.resolve.modules ?? []),
    ]
    config.resolve.alias = {
      ...config.resolve.alias,
      "cobe$": path.join(appNodeModules, "cobe"),
      "lucide-react$": path.join(appNodeModules, "lucide-react"),
      "three$": path.join(appNodeModules, "three"),
    }
    return config
  },
}

export default nextConfig
