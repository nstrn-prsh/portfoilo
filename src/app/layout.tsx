import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Nastaran Poursharif — Senior Frontend Developer | React & TypeScript',
  description:
    'Explore the career world of Nastaran Poursharif — Senior Frontend Developer with 5+ years building scalable apps for fintech (Tejarat Bank) and healthtech (15M+ users). Interactive 3D portfolio.',
  keywords:
    'React Developer, Frontend Developer, TypeScript, Next.js, Redux Toolkit, 3D Portfolio, R3F, Tehran',
  authors: [{ name: 'Nastaran Poursharif' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://portfolio-nastaran.vercel.app',
    title: 'Nastaran Poursharif — Senior Frontend Developer',
    description:
      'An interactive 3D world documenting 5+ years of frontend engineering across fintech and healthtech at national scale.',
    siteName: 'Nastaran Poursharif Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nastaran Poursharif — Senior Frontend Developer',
    description: 'Interactive 3D portfolio — scroll through a career world.',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">{children}</body>
    </html>
  )
}