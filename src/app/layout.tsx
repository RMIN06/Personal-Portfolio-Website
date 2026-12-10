import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import { ExperienceSettings } from "@/components/experience-settings";
import { SiteEntrance } from "@/components/site-entrance";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Muhammad Ibrahim — Developer, AI Engineer & Designer",
  description:
    "Full-stack products, intelligent tools, and thoughtful digital experiences. Explore the work of Muhammad Ibrahim, a developer and AI engineer based in Pakistan.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${spaceGrotesk.variable} antialiased dark`}
    >
      <body className="min-h-full bg-bg text-fg">
        <ExperienceSettings>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <SiteEntrance>
            <Nav />
            {children}
          </SiteEntrance>
        </ExperienceSettings>
      </body>
    </html>
  );
}
