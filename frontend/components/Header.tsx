'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Btn } from './Btn';

export function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <style>{`
        .header-search { display: block; }
        .header-nav-desktop { display: flex; }
        .header-hamburger { display: none; }

        @media (max-width: 640px) {
          .header-search { display: none; }
          .header-nav-desktop { display: none; }
          .header-hamburger { display: flex; }
        }
      `}</style>

      <header style={{
        background: '#fff',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 16px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          {/* Logo */}
          <Link href="/" onClick={closeMenu} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <span style={{ fontSize: '22px' }}>🌿</span>
            <span style={{ fontSize: '18px', fontWeight: 800, color: '#16a34a' }}>MercadoAhora</span>
          </Link>

          {/* Search — hidden on mobile */}
          <div className="header-search" style={{ flex: 1, maxWidth: '460px', margin: '0 8px' }}>
            <form action="/products" method="GET">
              <input
                name="search"
                type="text"
                placeholder="Buscar productos..."
                style={{
                  width: '100%',
                  padding: '8px 16px',
                  borderRadius: '9999px',
                  border: '1.5px solid #e2e8f0',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </form>
          </div>

          {/* Desktop nav */}
          <nav className="header-nav-desktop" style={{ alignItems: 'center', gap: '6px', marginLeft: 'auto', flexShrink: 0 }}>
            <NavLinks user={user} count={count} logout={logout} onNavigate={closeMenu} />
          </nav>

          {/* Mobile: cart icon + hamburger */}
          <div className="header-hamburger" style={{ marginLeft: 'auto', alignItems: 'center', gap: '4px' }}>
            <Link href="/cart" style={{ padding: '8px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#475569' }}>
              🛒
              {count > 0 && (
                <span style={{ background: '#ef4444', color: '#fff', fontSize: '11px', fontWeight: 700, borderRadius: '9999px', padding: '1px 5px' }}>
                  {count}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              style={{ padding: '8px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '22px', color: '#475569', display: 'flex', alignItems: 'center' }}
              aria-label="Menú"
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile search bar */}
        {menuOpen && (
          <div style={{ padding: '0 16px 12px', borderTop: '1px solid #f1f5f9' }}>
            <form action="/products" method="GET" onSubmit={closeMenu}>
              <input
                name="search"
                type="text"
                placeholder="Buscar productos..."
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  borderRadius: '9999px',
                  border: '1.5px solid #e2e8f0',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </form>
          </div>
        )}

        {/* Mobile menu dropdown */}
        {menuOpen && (
          <nav style={{
            borderTop: '1px solid #e2e8f0',
            background: '#fff',
            padding: '8px 0 16px',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <MobileNavLinks user={user} count={count} logout={logout} onNavigate={closeMenu} />
          </nav>
        )}
      </header>
    </>
  );
}

/* ── Shared nav items ── */

interface NavProps {
  user: { username: string; role: string } | null;
  count: number;
  logout: () => void;
  onNavigate: () => void;
}

function NavLinks({ user, count, logout, onNavigate }: NavProps) {
  return (
    <>
      <Link href="/products" onClick={onNavigate} className="nav-link"
        style={{ padding: '8px 10px', borderRadius: '8px', textDecoration: 'none', color: '#475569', fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap' }}>
        Productos
      </Link>

      <Link href="/cart" onClick={onNavigate} className="nav-link"
        style={{ padding: '8px 10px', borderRadius: '8px', textDecoration: 'none', color: '#475569', fontSize: '14px', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        🛒
        {count > 0 && (
          <span style={{ background: '#ef4444', color: '#fff', fontSize: '11px', fontWeight: 700, borderRadius: '9999px', padding: '1px 6px' }}>
            {count}
          </span>
        )}
      </Link>

      {user ? (
        <>
          {(user.role === 'SELLER' || user.role === 'ADMIN') && (
            <Link href="/seller" onClick={onNavigate} className="nav-link"
              style={{ padding: '8px 10px', borderRadius: '8px', textDecoration: 'none', color: '#475569', fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap' }}>
              Mi tienda
            </Link>
          )}
          {user.role === 'ADMIN' && (
            <Link href="/admin" onClick={onNavigate} className="nav-link"
              style={{ padding: '8px 10px', borderRadius: '8px', textDecoration: 'none', color: '#475569', fontSize: '14px', fontWeight: 500 }}>
              Admin
            </Link>
          )}
          <button onClick={logout} className="nav-link"
            style={{ padding: '8px 14px', borderRadius: '8px', background: '#f1f5f9', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 500, color: '#475569', whiteSpace: 'nowrap' }}>
            Salir ({user.username})
          </button>
        </>
      ) : (
        <>
          <Link href="/auth/login" onClick={onNavigate} className="nav-link"
            style={{ padding: '8px 10px', borderRadius: '8px', textDecoration: 'none', color: '#475569', fontSize: '14px', fontWeight: 500 }}>
            Ingresar
          </Link>
          <Btn href="/auth/register" size="sm" onClick={onNavigate}>Registrarse</Btn>
        </>
      )}
    </>
  );
}

function MobileNavLinks({ user, count, logout, onNavigate }: NavProps) {
  const itemStyle: React.CSSProperties = {
    padding: '14px 20px',
    textDecoration: 'none',
    color: '#1e293b',
    fontSize: '16px',
    fontWeight: 500,
    borderBottom: '1px solid #f1f5f9',
    display: 'block',
  };

  return (
    <>
      <Link href="/products" onClick={onNavigate} style={itemStyle}>Productos</Link>

      {user ? (
        <>
          {(user.role === 'SELLER' || user.role === 'ADMIN') && (
            <Link href="/seller" onClick={onNavigate} style={itemStyle}>🏪 Mi tienda</Link>
          )}
          {user.role === 'ADMIN' && (
            <Link href="/admin" onClick={onNavigate} style={itemStyle}>⚙️ Admin</Link>
          )}
          <button onClick={logout} style={{ ...itemStyle, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%', color: '#ef4444' }}>
            Salir ({user.username})
          </button>
        </>
      ) : (
        <>
          <Link href="/auth/login" onClick={onNavigate} style={itemStyle}>Ingresar</Link>
          <Link href="/auth/register" onClick={onNavigate} style={{ ...itemStyle, color: '#16a34a', fontWeight: 700 }}>
            Registrarse
          </Link>
        </>
      )}
    </>
  );
}
