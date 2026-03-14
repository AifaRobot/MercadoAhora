'use client';

import Link from 'next/link';
import { ECO_CONFIG } from '../../lib/ecoScore';
import type { EcoScore } from '../../lib/types';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Btn } from '../../components/Btn';

export default function CartPage() {
  const { user } = useAuth();
  const { items, removeItem, clear } = useCart();

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '64px' }}>
        <p style={{ fontSize: '48px', margin: '0 0 16px' }}>🛒</p>
        <p style={{ marginBottom: '24px', color: '#64748b' }}>Debés iniciar sesión para ver tu carrito.</p>
        <Btn href="/auth/login" size="lg" rounded>Iniciar sesión</Btn>
      </div>
    );
  }

  const total = items.reduce((sum, item) => sum + parseFloat(String(item.product.price)) * item.quantity, 0);

  return (
    <>
      <style>{`
        .cart-grid {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 24px;
          align-items: start;
        }
        .cart-summary {
          position: sticky;
          top: 80px;
        }
        .cart-item {
          display: flex;
          gap: 16px;
          align-items: center;
        }
        .cart-item-image {
          width: 80px;
          height: 80px;
          flex-shrink: 0;
        }
        .cart-item-price {
          text-align: right;
          flex-shrink: 0;
        }
        @media (max-width: 640px) {
          .cart-grid {
            grid-template-columns: 1fr;
          }
          .cart-summary {
            position: static;
          }
          .cart-item {
            flex-wrap: wrap;
          }
          .cart-item-image {
            width: 64px;
            height: 64px;
          }
          .cart-item-price {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-top: 8px;
            border-top: 1px solid #f1f5f9;
          }
        }
      `}</style>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 16px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '24px' }}>Mi carrito</h1>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px', background: '#fff', borderRadius: '12px' }}>
            <p style={{ fontSize: '48px', margin: '0 0 16px' }}>🛒</p>
            <p style={{ color: '#64748b', marginBottom: '24px' }}>Tu carrito está vacío.</p>
            <Btn href="/products" size="lg" rounded>Ver productos</Btn>
          </div>
        ) : (
          <div className="cart-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {items.map((item) => {
                const price = parseFloat(String(item.product.price));
                const ecoConfig = ECO_CONFIG[item.product.ecoScore as EcoScore];
                return (
                  <div key={item.id} style={{ background: '#fff', borderRadius: '12px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    <div className="cart-item">
                      <div className="cart-item-image" style={{ borderRadius: '8px', background: '#f1f5f9', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {item.product.images?.[0] ? (
                          <img src={item.product.images[0].url} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : <span style={{ fontSize: '32px' }}>🛒</span>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Link href={`/products/${item.product.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.product.name}</h3>
                        </Link>
                        {ecoConfig && <span style={{ backgroundColor: ecoConfig.color, color: ecoConfig.textColor, padding: '1px 8px', fontSize: '11px', borderRadius: '9999px', fontWeight: 600 }}>🌱 {ecoConfig.label}</span>}
                        <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
                          {item.quantity} × ${price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="cart-item-price">
                        <p style={{ margin: '0 0 8px', fontWeight: 700, color: '#16a34a', fontSize: '16px' }}>
                          ${(price * item.quantity).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                        </p>
                        <Btn onClick={() => removeItem(item.product.id)} variant="red" size="sm">Eliminar</Btn>
                      </div>
                    </div>
                  </div>
                );
              })}

              <Btn onClick={clear} variant="gray">Vaciar carrito</Btn>
            </div>

            {/* Summary */}
            <div className="cart-summary" style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Resumen</h2>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: '#64748b' }}>
                <span>Subtotal ({items.length} producto{items.length !== 1 ? 's' : ''})</span>
                <span>${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '16px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontWeight: 700, fontSize: '18px' }}>
                <span>Total</span>
                <span style={{ color: '#16a34a' }}>${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
              </div>
              <Btn href="/checkout" size="lg" fullWidth>Finalizar compra</Btn>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
