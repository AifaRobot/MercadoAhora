'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Btn } from '../../components/Btn';
import type { Order } from '../../lib/types';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, clear } = useCart();
  const router = useRouter();
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    router.replace('/auth/login');
    return null;
  }

  const total = items.reduce((sum, item) => sum + parseFloat(String(item.product.price)) * item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    setError('');
    try {
      // 1. Crear la orden
      const order = await apiFetch<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({ shippingAddress: address, notes }),
      });

      // 2. Crear preferencia de MercadoPago
      const { initPoint, sandboxInitPoint } = await apiFetch<{ initPoint: string; sandboxInitPoint: string }>(
        '/payments/preference',
        { method: 'POST', body: JSON.stringify({ orderId: order.id }) }
      );

      // 3. Vaciar carrito y redirigir a MercadoPago
      clear();
      const mpUrl = process.env.NODE_ENV === 'production' ? initPoint : (sandboxInitPoint || initPoint);
      window.location.href = mpUrl;
    } catch (err: any) {
      setError(err.message || 'Error al procesar el pedido');
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '24px' }}>Finalizar compra</h1>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Datos de entrega</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
                Dirección de envío
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej: Av. Corrientes 1234, Buenos Aires"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
                Notas adicionales
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Instrucciones especiales, horarios, etc."
                rows={3}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', resize: 'vertical', boxSizing: 'border-box' }}
              />
            </div>
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Resumen del pedido</h2>
          {items.map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span>{item.product.name} × {item.quantity}</span>
              <span style={{ fontWeight: 600 }}>
                ${(parseFloat(String(item.product.price)) * item.quantity).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '18px', marginTop: '16px' }}>
            <span>Total</span>
            <span style={{ color: '#16a34a' }}>${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        {error && <p style={{ color: '#ef4444', fontWeight: 600 }}>{error}</p>}

        <Btn type="submit" variant="blue" size="lg" fullWidth disabled={loading || items.length === 0}>
          {loading ? 'Procesando...' : '💳 Pagar con MercadoPago'}
        </Btn>
      </form>
    </div>
  );
}
