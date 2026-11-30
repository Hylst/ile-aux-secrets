import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: "L'Île aux secrets : la carte du vieux pirate",
  description:
    "Explorez une île mystérieuse, collectez des objets et découvrez le trésor caché dans ce jeu d'aventure interactif.",
  applicationName: "L'Île aux secrets",
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://games.hylst.fr/ile-aux-secrets/' },
  openGraph: { type: 'website', url: 'https://games.hylst.fr/ile-aux-secrets/', siteName: 'Hylst Games', locale: 'fr_FR', title: "L'Île aux secrets : la carte du vieux pirate", description: "Explorez une île mystérieuse, collectez des objets et découvrez le trésor caché.", images: [{ url: 'https://games.hylst.fr/ile-aux-secrets/og-image.png', width: 1200, height: 630, alt: "La carte de l'île aux secrets" }] },
  twitter: { card: 'summary_large_image', title: "L'Île aux secrets", description: 'Aventure point-and-click sur une île au trésor.', images: ['https://games.hylst.fr/ile-aux-secrets/og-image.png'] },
  authors: [{ name: 'Geoffroy Streit (Hylst)' }],
  icons: {
    icon: [
      {
        url: './icon-light-32x32.webp',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: './icon-dark-32x32.webp',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: './icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: './apple-icon.webp',
  },
}

export const viewport: Viewport = {
  themeColor: '#1a1a2e',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className="bg-background">
      <head>
        <meta property="og:image:type" content="image/png" />
      </head>
      <body className="font-sans antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  )
}
