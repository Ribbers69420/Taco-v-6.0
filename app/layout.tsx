import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#07090E',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Quantum Taco Framework v6.0',
  description:
    'Offline-capable 3D Quantum-Cognitive desktop application with Hilbert space visualization, unitary Phi-layer transformations, entanglement telemetry, and high-thinking reasoning.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'QuantumTaco',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Quantum Taco Framework v6.0',
    description:
      'Offline-capable 3D Quantum-Cognitive desktop application with Hilbert space visualization, unitary Phi-layer transformations, entanglement telemetry, and high-thinking reasoning.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quantum Taco Framework v6.0',
    description:
      'Offline-capable 3D Quantum-Cognitive desktop application with Hilbert space visualization, unitary Phi-layer transformations, entanglement telemetry, and high-thinking reasoning.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className="bg-[#07090E] text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200 overflow-hidden"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
