import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Nastaran Poursharif - React Developer & Frontend Developer',
  description: 'Frontend Developer with 5+ years of experience specializing in React, TypeScript, and modern web technologies. Expert in building scalable applications for banking and healthcare sectors.',
  keywords: 'React Developer, Frontend Developer, TypeScript, Next.js, JavaScript, Web Developer, Tehran, Iran',
  authors: [{ name: 'Nastaran Poursharif' }],
  creator: 'Nastaran Poursharif',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://nastaran-poursharif.vercel.app',
    title: 'Nastaran Poursharif - React Developer & Frontend Developer',
    description: 'Frontend Developer with 5+ years of experience specializing in React, TypeScript, and modern web technologies.',
    siteName: 'Nastaran Poursharif Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nastaran Poursharif - React Developer',
    description: 'Frontend Developer with 5+ years of experience specializing in React and TypeScript.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-950 text-white antialiased`}>
        {children}
      </body>
    </html>
  )
}