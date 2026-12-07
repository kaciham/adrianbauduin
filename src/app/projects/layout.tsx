import type { Metadata } from 'next';

// Page client ('use client') : metadata portée par ce layout serveur.
// Sans lui, la page hérite de la canonical de l'accueil.
export const metadata: Metadata = {
  alternates: { canonical: 'https://adrianbauduin.com/projects' },
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
