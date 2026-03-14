import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'sonner';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { Header } from '../components/Header';

export const metadata: Metadata = {
  title: 'MercadoAhora — Productos sustentables de Argentina',
  description: 'Marketplace de productos agroecológicos, orgánicos y artesanales argentinos.',
  icons: { icon: '/logo.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <CartProvider>
            <Header />
            <main style={{ minHeight: 'calc(100vh - 64px)' }}>
              {children}
            </main>
            <Toaster position="top-right" richColors />
            <footer
              style={{
                background: '#1e293b',
                color: '#94a3b8',
                padding: '32px 16px',
                textAlign: 'center',
                fontSize: '14px',
              }}
            >
              <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <p style={{ margin: '0 0 8px', color: '#f8fafc', fontSize: '16px', fontWeight: 700 }}>
                  🌿 MercadoAhora
                </p>
                <p style={{ margin: 0 }}>Conectando productores argentinos sustentables con consumidores conscientes.</p>
              </div>
            </footer>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
