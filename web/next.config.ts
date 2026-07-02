import withBundleAnalyzer from "@next/bundle-analyzer";
import withPWA from "@ducanh2912/next-pwa";
import type { NextConfig } from "next";

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const pwaConfig = withPWA({
  dest: "public",
  disable: process.env.NEXT_PUBLIC_ENABLE_PWA !== "true",
  register: true,
  skipWaiting: true,
  sw: "sw.js",
  workboxOptions: {
    disableDevLogs: true,
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
        handler: "CacheFirst",
        options: {
          cacheName: "google-fonts",
          expiration: { maxEntries: 4, maxAgeSeconds: 365 * 24 * 60 * 60 }
        }
      },
      {
        urlPattern: /\.(?:eot|otf|ttc|ttf|woff|woff2|font.css)$/i,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "static-font-assets",
          expiration: { maxEntries: 4, maxAgeSeconds: 7 * 24 * 60 * 60 }
        }
      },
      {
        urlPattern: /\.(?:jpg|jpeg|gif|png|svg|ico|webp)$/i,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "static-image-assets",
          expiration: { maxEntries: 64, maxAgeSeconds: 24 * 60 * 60 }
        }
      },
      {
        urlPattern: /\.(?:js)$/i,
        handler: "StaleWhileRevalidate",
        options: { cacheName: "static-js-assets", expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 } }
      },
      {
        urlPattern: /\.(?:css|less)$/i,
        handler: "StaleWhileRevalidate",
        options: { cacheName: "static-style-assets", expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 } }
      },
      {
        urlPattern: /\/_next\/image\?url=.+$/i,
        handler: "StaleWhileRevalidate",
        options: { cacheName: "next-image", expiration: { maxEntries: 64, maxAgeSeconds: 24 * 60 * 60 } }
      },
      {
        urlPattern: /\.(?:json|xml|csv)$/i,
        handler: "NetworkFirst",
        options: { cacheName: "static-data-assets", expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 } }
      },
      {
        urlPattern: ({ url }) => {
          const isSameOrigin = self.location.origin === url.origin;
          if (!isSameOrigin) return false;
          const pathname = url.pathname;
          return !pathname.startsWith("/api/") && pathname !== "/";
        },
        handler: "NetworkFirst",
        options: {
          cacheName: "pages",
          expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 },
          networkTimeoutSeconds: 10
        }
      }
    ],
    navigateFallback: "/offline",
    navigateFallbackDenylist: [/^\/api\//, /^\/ws\//, /\/_next\//, /\/\[.*\]/]
  }
});

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  cacheComponents: false,
  turbopack: {
    resolveAlias: {
      // Shim @tiptap/extension-table for packages (tiptap-pagination-plus)
      // that import it with a default export which v3.x removed
      "@tiptap/extension-table": require.resolve("./src/shims/tiptap-extension-table.ts"),
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-icons",
      "date-fns",
      "recharts",
      "@tiptap/react",
      "@tiptap/core",
      "react-icons",
    ],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  compress: true,
};

export default pwaConfig(bundleAnalyzer(nextConfig));
