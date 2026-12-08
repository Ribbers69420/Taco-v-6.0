import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Quantum Taco Framework v6.0',
    short_name: 'QuantumTaco',
    description:
      'Offline-capable 3D Quantum-Cognitive desktop application with Hilbert space visualization, unitary Phi-layer transformations, entanglement telemetry, and high-thinking reasoning.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#07090E',
    theme_color: '#07090E',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
