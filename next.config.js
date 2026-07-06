/** @type {import('next').NextConfig} */
// VPS: subdominio superpanel.mycarrito.com.ar → NO definir NEXT_PUBLIC_BASE_PATH.
// VPS bajo path (mycarrito.com.ar/super-panel) → NEXT_PUBLIC_BASE_PATH=/super-panel
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig = {
  basePath: basePath || undefined,
  reactStrictMode: true,
  trailingSlash: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
