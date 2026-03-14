'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { ECO_CONFIG } from '../../lib/ecoScore';
import { Btn } from '../../components/Btn';
import type { EcoScore, Product } from '../../lib/types';

export default function SellerDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    if (!user) { router.replace('/auth/login'); return; }
    if (user.role !== 'SELLER' && user.role !== 'ADMIN') { router.replace('/'); return; }

    apiFetch<Product[]>('/products/my')
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este producto?')) return;
    setDeleting(id);
    try {
      await apiFetch(`/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success('Producto eliminado');
    } catch (err: any) {
      toast.error(err.message || 'Error al eliminar');
    } finally {
      setDeleting(null);
    }
  };

  if (!user || loading) return <div style={{ textAlign: 'center', padding: '64px' }}>Cargando...</div>;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, margin: '0 0 4px' }}>Mi tienda</h1>
          <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>{products.length} producto{products.length !== 1 ? 's' : ''} publicado{products.length !== 1 ? 's' : ''}</p>
        </div>
        <Btn href="/seller/products/new">+ Nuevo producto</Btn>
      </div>

      {products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px', background: '#fff', borderRadius: '12px' }}>
          <p style={{ fontSize: '48px', margin: '0 0 16px' }}>📦</p>
          <p style={{ color: '#64748b', marginBottom: '24px' }}>Todavía no publicaste ningún producto.</p>
          <Btn href="/seller/products/new" size="lg" rounded>Publicar mi primer producto</Btn>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Producto</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>EcoScore</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Precio</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Stock</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Estado</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product, i) => {
                const price = parseFloat(String(product.price));
                const ecoConfig = ECO_CONFIG[product.ecoScore as EcoScore];
                return (
                  <tr key={product.id} style={{ borderBottom: i < products.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>{product.name}</div>
                      <div style={{ color: '#94a3b8', fontSize: '12px' }}>{product.slug}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {ecoConfig && (
                        <span style={{ backgroundColor: ecoConfig.color, color: ecoConfig.textColor, padding: '2px 8px', fontSize: '11px', borderRadius: '9999px', fontWeight: 600 }}>
                          {ecoConfig.label}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, color: '#16a34a' }}>
                      ${price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right', color: product.stock === 0 ? '#ef4444' : '#1e293b' }}>
                      {product.stock}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '12px', fontWeight: 600, background: product.isActive ? '#dcfce7' : '#fee2e2', color: product.isActive ? '#15803d' : '#dc2626' }}>
                        {product.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <Btn href={`/products/${product.slug}`} variant="gray" size="sm">Ver</Btn>
                        <Btn href={`/seller/products/${product.id}/edit`} variant="blue-soft" size="sm">Editar</Btn>
                        <Btn onClick={() => handleDelete(product.id)} variant="red" size="sm" disabled={deleting === product.id}>
                          {deleting === product.id ? '...' : 'Eliminar'}
                        </Btn>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
