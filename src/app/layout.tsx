import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { ChatWidget } from "@/components/chat-widget";
import { ActivityTracker } from "@/components/activity-tracker";
import { AuroraBackground } from "@/components/aurora-background";
import { RecruiterBanner } from "@/components/recruiter-banner";
import { recruiterModeInitScript } from "@/components/recruiter-toggle";
import { SpotlightTracker } from "@/components/spotlight-tracker";
import { env, siteUrl } from "@/lib/env";
import { profile } from "@/lib/profile";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07060f" },
    { media: "(prefers-color-scheme: light)", color: "#f7f6ff" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} — ${profile.headline}`,
    template: `%s | ${profile.name}`,
  },
  description: profile.summary,
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: `${profile.name} — ${profile.headline}`,
    description: profile.positioningLine,
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — ${profile.headline}`,
    description: profile.positioningLine,
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.headline,
    description: profile.summary,
    url: siteUrl,
    email: profile.links.email,
    sameAs: [profile.links.github, profile.links.linkedin].filter((link) =>
      link.startsWith("https://"),
    ),
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location,
    },
    worksFor: profile.experience.map((item) => ({
      "@type": "Organization",
      name: item.company,
    })),
    alumniOf: profile.education.map((item) => ({
      "@type": "EducationalOrganization",
      name: item.institution,
    })),
  };

  return (
    <html
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
      lang="en"
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: recruiterModeInitScript }} />
        <ThemeProvider>
          <AuroraBackground />
          <SpotlightTracker />
          <a className="skip-link" href="#main-content">
            Skip to content
          </a>
          <SiteHeader />
          <main className="site-main" id="main-content">
            <RecruiterBanner />
            {children}
          </main>
          <ChatWidget />
          <ActivityTracker />
          <SiteFooter />
          <script
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
            }}
            type="application/ld+json"
          />
          {env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true" && <VercelAnalytics />}
        </ThemeProvider>
      </body>
    </html>
  );
}
