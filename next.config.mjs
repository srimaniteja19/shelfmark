/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: '/lectures/:path*', headers: [{ key: 'Cache-Control', value: 'private, max-age=3600' }] }];
  }
};
export default nextConfig;
