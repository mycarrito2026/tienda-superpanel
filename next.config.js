/** @type {import('next').NextConfig} */
// Etapa 8 VPS: bajo mycarrito.com.ar/super-panel usar NEXT_PUBLIC_BASE_PATH=/super-panel
// Etapa 5 Vercel: en subdominio (superpanel.mycarrito.com.ar) NO definir NEXT_PUBLIC_BASE_PATH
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
