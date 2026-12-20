import './global.css';

import type { Metadata } from 'next';
import { AppProviders } from './providers';
import { getPublicPlatformSettings } from '@/lib/server/public-platform-settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicPlatformSettings();
  return {
    title: {
      default: `${settings.platformName} — Visual MBBS Entrance Preparation`,
      template: `%s — ${settings.platformName}`,
    },
    description: settings.platformDescription,
    openGraph: {
      type: 'website',
      title: `${settings.platformName} — Understand more. Prepare better.`,
      description: settings.platformDescription,
    },
    twitter: { card: 'summary_large_image' },
    icons: { icon: '/favicon.ico' },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicPlatformSettings();
  return (
    <html lang={settings.language} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
