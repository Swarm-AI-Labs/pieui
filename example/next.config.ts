import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
    reactCompiler: false,
    transpilePackages: ['@swarm.ing/pieui'],
    turbopack: {
        root: process.cwd(),
    },
}

export default nextConfig
