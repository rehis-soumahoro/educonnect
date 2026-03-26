import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EduConnect — Espace Numérique de Travail',
  description: 'Plateforme de gestion scolaire pour les établissements privés en Côte d\'Ivoire',
  manifest: '/manifest.json',
  themeColor: '#1B5E3B',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <div className="app-shell">
          {children}
        </div>
      </body>
    </html>
  );
}
