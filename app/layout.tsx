import type { Metadata, Viewport } from "next";
import { createSEO } from "@/lib/seo";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ReduxProvider from "@/redux/provider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  ...createSEO({
    title: "Live Weather, Forecasts & Weather Map",
    description:
      "Check current conditions, hourly and 10-day weather forecasts, and an interactive weather map. Search locations and keep your saved places together with weatheris.",
    url: "https://weatheris.vercel.app/",
    keywords: [
      "weather forecast",
      "local weather forecast",
      "current weather",
      "weather today",
      "hourly weather forecast",
      "10 day weather forecast",
      "weekly weather forecast",
      "live weather conditions",
      "temperature forecast",
      "rain forecast",
      "wind forecast",
      "precipitation forecast",
      "UV index forecast",
      "sunrise and sunset times",
      "interactive weather map",
      "weather by location",
      "weather dashboard",
    ],
  }),
  applicationName: "weatheris",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "weather",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetBrainsMono.variable} lg:text-sm md:text-[17px] text-[17px] tracking-tight`}
    >
      <body>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}


