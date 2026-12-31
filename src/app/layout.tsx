import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { AppNav } from "@/components/app-nav";
import { Icon } from "@/components/icon";
import { run } from "@/db/client";
import { profile as profileQuery } from "@/db/queries";
import { siteUrl } from "@/lib/site";
import "./globals.css";
import appIcon from "./icon.svg";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const [profile] = await run(profileQuery);
  const title = `${profile.full_name}: ${profile.headline}`;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s | ${profile.full_name}` },
    description: profile.summary,
    openGraph: { title, description: profile.summary, type: "profile", siteName: profile.full_name },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [profile] = await run(profileQuery);
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} antialiased`}>
      <body className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:rounded-lg focus:bg-card focus:p-3">
          Skip to content
        </a>
        <header className="no-print flex items-center justify-between gap-4 border-b border-line bg-card px-4 py-3 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:border-r lg:border-b-0 lg:px-4 lg:py-6">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg text-[15px] font-semibold tracking-tight lg:px-3">
            <Image src={appIcon} alt="" width={28} height={28} unoptimized className="shrink-0" />
            {profile.full_name}
          </Link>
          <AppNav />
          <a href="/Napoli_Resume_2026.pdf" target="_blank" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90 lg:mt-auto">
            Resume PDF
            <Icon name="external" className="size-4" />
          </a>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </body>
    </html>
  );
}
