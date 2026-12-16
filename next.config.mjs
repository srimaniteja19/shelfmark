/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // keep visited pages in the browser's router cache briefly, so new lectures show up without a reload
  experimental: { staleTimes: { dynamic: 0, static: 30 } },
  async headers() {
    return [{ source: '/lectures/:path*', headers: [{ key: 'Cache-Control', value: 'private, max-age=3600' }] }];
  }
};
export default nextConfig;
