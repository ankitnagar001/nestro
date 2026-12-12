const rawBackend =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  "http://localhost:5000";

const backendOrigin = rawBackend
  .trim()
  .replace(/\/api\/?$/, "")
  .replace(/\/$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
