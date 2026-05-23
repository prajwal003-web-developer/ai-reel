import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { Cinzel, Crimson_Text, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const crimsonText = Crimson_Text({
  subsets: ['latin'],
  weight: ['400', '600'],
  style: ['normal', 'italic'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'REEL.AI — Cinematic AI Video Generator',
  description: 'Transform any idea into a cinematic short reel using AI. Powered by advanced language models, image generation, and video synthesis.',
  keywords: ['AI video generator', 'short film', 'reel maker', 'AI storytelling'],
  openGraph: {
    title: 'REEL.AI — Cinematic AI Video Generator',
    description: 'Transform any idea into a cinematic short reel',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${cinzel.variable} ${crimsonText.variable} ${jetbrainsMono.variable}`}>
        <body className="bg-void min-h-screen antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
