import { ReduxProvider } from "@/redux/provider";
import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import QueryClientCustom from "@/components/queryClient";
import { Providers } from "./providers";
import { getSiteData } from "@/lib/getSiteData";
import { Toaster } from "sonner";
import { ThemeScript } from "@/components/ThemeScript";
import VisitorTracker from "@/components/tracking/VisitorTracker";
import { TrackingProvider } from "@/components/providers/TrackingProvider";
import { headers } from "next/headers";
const cairo = Cairo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  userScalable: false,
  height: "device-height",
  minimumScale: 1,
  interactiveWidget: "resizes-visual",
};

export async function generateMetadata(): Promise<Metadata> {
  // Fetch site data from the database
  const siteData = await getSiteData();

  // Get the base URL from request headers (works in server components)
  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const protocol = headersList.get("x-forwarded-proto") || "http";
  const url = `${protocol}://${host}`;

  return {
    title: {
      template: `%s | ${siteData.siteNameArabic}`,
      default: siteData.siteNameArabic,
    },
    description: siteData.siteDescription,
    icons: {
      icon: siteData.favicon || "/favicon.ico",
      apple: siteData.favicon || "/favicon.ico",
    },
    openGraph: {
      title: siteData.siteNameArabic,
      description: siteData.siteDescription,
      url: url,
      siteName: siteData.siteNameArabic,
      locale: "ar_KW",
      type: "website",
      images: [
        {
          url:
            siteData.logo ||
            "https://res.cloudinary.com/dfviphfk3/image/upload/v1745549802/ecommerce/sox9cfgblpzmbyaeguas.png",
          width: 800,
          height: 600,
          alt: siteData.siteNameArabic,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteData.siteNameArabic,
      description: siteData.siteDescription,
      images: [
        siteData.logo ||
          "https://res.cloudinary.com/dfviphfk3/image/upload/v1745549802/ecommerce/sox9cfgblpzmbyaeguas.png",
      ],
    },
    alternates: {
      canonical: url,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteData = await getSiteData();
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        {/* DNS prefetch for external resources */}
        <link rel="dns-prefetch" href="//res.cloudinary.com" />
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin=""
        />

        {/* Preload the logo image for better LCP */}
        {siteData.logo && siteData.logo.startsWith("http") && (
          <link
            rel="preload"
            as="image"
            href={siteData.logo}
            sizes="144px"
            fetchPriority="high"
          />
        )}

        <ThemeScript />
      </head>
      <body className={cairo.className} suppressHydrationWarning>
        <QueryClientCustom>
          <Providers>
            <ReduxProvider>
              <VisitorTracker />
              <TrackingProvider>{children}</TrackingProvider>
            </ReduxProvider>
            <Toaster position="top-right" />
          </Providers>
        </QueryClientCustom>
      </body>
    </html>
  );
}
