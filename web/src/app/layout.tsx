import type { Metadata, Viewport } from "next";
import "@/styles/global.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Lexa - Legal Document Management",
  description:
    "Professional legal document management and collaboration platform",
  openGraph: {
    title: "Lexa - Legal Document Management",
    description: "Professional legal document management and collaboration platform",
    images: ["/logo-new.svg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lexa - Legal Document Management",
    description: "Professional legal document management and collaboration platform",
    images: ["/logo-new.svg"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Lexa"
  },
  formatDetection: {
    telephone: false
  },
  icons: {
    icon: [
      { url: "/logo-new.svg", sizes: "any", type: "image/svg+xml" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: [
      { url: "/icons/apple-icon-180x180.png", sizes: "180x180", type: "image/png" }
    ]
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a1a" }
  ]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </head>
      <body>
        <Providers>{children}</Providers>
        <svg style={{ display: "none" }}>
          <filter
            id="glass-primitive-frosted"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feTurbulence
              type="turbulence"
              baseFrequency="0.02"
              numOctaves="3"
              result="turb"
            ></feTurbulence>

            <feGaussianBlur
              in="turb"
              stdDeviation="2"
              result="blurredTurb"
            ></feGaussianBlur>

            <feDisplacementMap
              in="SourceGraphic"
              in2="blurredTurb"
              scale="30"
              xChannelSelector="R"
              yChannelSelector="G"
              result="distorted"
            ></feDisplacementMap>

            <feGaussianBlur
              in="distorted"
              stdDeviation="1.5"
              result="glassy"
            ></feGaussianBlur>

            <feSpecularLighting
              in="blurredTurb"
              surfaceScale="5"
              specularConstant="0.1"
              specularExponent="20"
              lightingColor="black"
              result="light"
            >
              <fePointLight x="150" y="80" z="200"></fePointLight>
            </feSpecularLighting>

            <feBlend in="glassy" in2="light" mode="screen"></feBlend>
          </filter>
        </svg>
      </body>
    </html>
  );
}
