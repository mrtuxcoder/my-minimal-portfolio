import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "10.172.85.74",
    "10.172.85.74:3000",
    "10.128.104.49",
    "10.128.104.49:3000",
    "localhost",
    "localhost:3000",
    "127.0.0.1",
    "127.0.0.1:3000",
    "*.local",
  ],
};

export default nextConfig;
