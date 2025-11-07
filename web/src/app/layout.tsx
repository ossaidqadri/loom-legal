import type { Metadata } from "next";
import "@/styles/global.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Lexa - Legal Document Management",
  description:
    "Professional legal document management and collaboration platform",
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
            {/* Step 1: Create a turbulence map to simulate liquid distortion */}
            <feTurbulence
              type="turbulence"
              baseFrequency="0.02"
              numOctaves={3}
              result="turb"
            />
            {/* Step 2: Smooth the turbulence */}
            <feGaussianBlur in="turb" stdDeviation={2} result="blurredTurb" />
            {/* Step 3: Use the turbulence to displace the background (refraction) */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="blurredTurb"
              scale={30}
              xChannelSelector="R"
              yChannelSelector="G"
              result="distorted"
            />
            {/* Step 4: Add a soft inner blur to simulate glass thickness */}
            <feGaussianBlur in="distorted" stdDeviation="1.5" result="glassy" />
            {/* Step 5: Slight specular lighting to get the “lens” highlight */}
            <feSpecularLighting
              in="blurredTurb"
              surfaceScale={5}
              specularConstant="0.1"
              specularExponent={20}
              lightingColor="black"
              result="light"
            >
              <fePointLight x={150} y={80} z={200} />
            </feSpecularLighting>
            {/* Step 6: Blend lighting with glass */}
            <feBlend in="glassy" in2="light" mode="screen" />
          </filter>
        </svg>
      </body>
    </html>
  );
}
