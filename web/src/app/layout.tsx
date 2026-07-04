import type { Metadata, Viewport } from "next";
import "@/styles/global.css";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { Providers } from "./providers";
import {
  Roboto,
  Open_Sans,
  Lato,
  Montserrat,
  Playfair_Display,
  Roboto_Mono,
  Merriweather,
  PT_Serif,
  Noto_Sans,
  Noto_Serif,
  Inter,
  Libre_Baskerville,
  Inconsolata,
} from "next/font/google";

const roboto = Roboto({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-roboto",
  display: "swap",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
});

const lato = Lato({
  weight: ["300", "400", "700"],
  subsets: ["latin"],
  variable: "--font-lato",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
  display: "swap",
});

const merriweather = Merriweather({
  weight: ["300", "400", "700"],
  subsets: ["latin"],
  variable: "--font-merriweather",
  display: "swap",
});

const ptSerif = PT_Serif({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pt-serif",
  display: "swap",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto-sans",
  display: "swap",
});

const notoSerif = Noto_Serif({
  subsets: ["latin"],
  variable: "--font-noto-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-libre-baskerville",
  display: "swap",
});

const inconsolata = Inconsolata({
  subsets: ["latin"],
  variable: "--font-inconsolata",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Loom Legal - Legal Document Management",
  description:
    "Professional legal document management and collaboration platform",
  openGraph: {
    title: "Loom Legal - Legal Document Management",
    description: "Professional legal document management and collaboration platform",
    images: ["/otherdev-chat-logo-32.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Loom Legal - Legal Document Management",
    description: "Professional legal document management and collaboration platform",
    images: ["/otherdev-chat-logo-32.webp"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Loom Legal"
  },
  formatDetection: {
    telephone: false
  },
  icons: {
    icon: [
      { url: "/otherdev-chat-logo-32.webp", sizes: "32x32", type: "image/webp" },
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
    <html
      lang="en"
      className={`${roboto.variable} ${openSans.variable} ${lato.variable} ${montserrat.variable} ${playfairDisplay.variable} ${robotoMono.variable} ${merriweather.variable} ${ptSerif.variable} ${notoSans.variable} ${notoSerif.variable} ${inter.variable} ${libreBaskerville.variable} ${inconsolata.variable}`}
    >
      <head>
        <link rel="icon" type="image/webp" href="/otherdev-chat-logo-32.webp" />
      </head>
      <body>
        <ClerkProvider
          appearance={{
            theme: shadcn,
            options: {
              logoImageUrl: '/TheOtherDevLogo.jpeg',
              logoLinkUrl: '/',
            },
          }}
        >
          <Providers>{children}</Providers>
        </ClerkProvider>
        <svg aria-hidden="true" focusable="false" style={{ display: "none" }}>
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
