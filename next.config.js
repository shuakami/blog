/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // 允许本地/私有IP（开发环境使用代理时需要）
    dangerouslyAllowLocalIP: true,
  },

  // 优化静态生成
  output: 'standalone',
  cacheComponents: true,
  partialPrefetching: true,

  // 类型路由
  typedRoutes: true,

  // 实验性功能
  experimental: {
    scrollRestoration: true,
    dynamicOnHover: true,
    serverActions: {
      allowedOrigins: ['localhost:3000', 'sdjz.wiki'],
    },
  },

  // 代理配置
  env: {
    HTTPS_PROXY: process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:7890' : undefined,
    HTTP_PROXY: process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:7890' : undefined,
  },

  // Reuse local artwork and fonts across pages. Filenames are not hashed,
  // so allow revalidation and keep API/HTML caching under Next's control.
  async headers() {
    return [
      {
        source: '/:folder(game-stills|works|designs|summer|print|ornaments|friends/assets)/:path(.*).:ext(jpg|png|webp|svg|ttf)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
      },
      {
        source: '/type/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=604800' }],
      },
    ];
  },

  // 重定向配置
  async redirects() {
    return [
      {
        source: '/posts/:slug',
        destination: '/post/:slug',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
