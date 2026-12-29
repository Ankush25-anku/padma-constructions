/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Keep resized photos for a month instead of remaking them every minute.
    minimumCacheTTL: 2678400,
    deviceSizes: [640, 828, 1080, 1440, 1920],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
  // Addresses from the previous site keep working.
  async redirects() {
    const moved = {
      "/project": "/projects",
      "/village": "/projects/nanasu-village",
      "/detail": "/projects/nanasu-village",
      "/bhoomi": "/projects/nanasu-bhoomi",
      "/park": "/projects/nvn-green-park",
      "/maa": "/projects/maa-elite",
      "/service": "/services",
      "/feature": "/about",
      "/team": "/about",
      "/testimonial": "/about",
      "/quote": "/contact",
      "/price": "/contact",
    };
    return Object.entries(moved).map(([source, destination]) => ({
      source,
      destination,
      permanent: false,
    }));
  },
};

export default nextConfig;
