'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '../../../lib/api';
import { Btn } from '../../../components/Btn';
import type { Order } from '../../../lib/types';

const MP_STATUS_CONFIG = {
  approved: {
    bg: '#dcfce7',
    color: '#14532d',
    icon: '✅',
    title: '¡Pago aprobado!',
    message: 'Tu pedido está confirmado y en preparación.',
  },
  pending: {
    bg: '#fefce8',
    color: '#713f12',
    icon: '⏳',
    title: 'Pago pendiente',
    message: 'Tu pago está siendo procesado. Te notificaremos cuando se acredite.',
  },
  failure: {
    bg: '#fee2e2',
    color: '#7f1d1d',
    icon: '❌',
    title: 'El pago no se completó',
    message: 'Podés intentar nuevamente o elegir otro método de pago.',
  },
} as const;

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const mpStatus = searchParams.get('mp_status') as keyof typeof MP_STATUS_CONFIG | null;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Order>(`/orders/my/${id}`)
      .then(setOrder)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ textAlign: 'center', padding: '64px' }}>Cargando...</div>;
  if (!order) return <div style={{ textAlign: 'center', padding: '64px' }}>Pedido no encontrado.</div>;

  const total = parseFloat(String(order.totalAmount));
  const statusBanner = mpStatus && MP_STATUS_CONFIG[mpStatus] ? MP_STATUS_CONFIG[mpStatus] : null;

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 16px' }}>
      {statusBanner && (
        <div style={{ background: statusBanner.bg, borderRadius: '12px', padding: '20px 24px', marginBottom: '24px', textAlign: 'center' }}>
          <p style={{ margin: '0 0 4px', fontSize: '24px' }}>{statusBanner.icon}</p>
          <p style={{ margin: '0 0 4px', color: statusBanner.color, fontWeight: 700, fontSize: '18px' }}>
            {statusBanner.title}
          </p>
          <p style={{ margin: 0, color: statusBanner.color, fontSize: '14px' }}>
            {statusBanner.message}
          </p>
          {mpStatus === 'failure' && (
            <div style={{ marginTop: '12px' }}>
              <Btn href="/cart" variant="blue" size="sm" rounded>Volver al carrito</Btn>
            </div>
          )}
        </div>
      )}

      <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>Pedido #{order.id}</h1>
      <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '14px' }}>
        Estado:{' '}
        <strong style={{ color: order.status === 'CONFIRMED' ? '#16a34a' : order.status === 'CANCELLED' ? '#dc2626' : '#f59e0b' }}>
          {order.status}
        </strong>
        {' · '}
        {new Date(order.createdAt).toLocaleDateString('es-AR', { dateStyle: 'long' })}
      </p>

      <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Productos</h2>
        {order.items.map((item) => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
            <span>Producto #{item.productId} × {item.quantity}</span>
            <span style={{ fontWeight: 600 }}>
              ${(parseFloat(String(item.unitPrice)) * item.quantity).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '18px', marginTop: '16px' }}>
          <span>Total</span>
          <span style={{ color: '#16a34a' }}>${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      {order.shippingAddress && (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: '16px', fontSize: '14px', color: '#475569' }}>
          📦 <strong>Envío a:</strong> {order.shippingAddress}
        </div>
      )}

      <Btn href="/products" size="lg" rounded>Seguir comprando</Btn>
    </div>
  );
}
