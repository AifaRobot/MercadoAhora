'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Btn } from '../../components/Btn';
import type { Order, Category } from '../../lib/types';

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#fde68a',
  CONFIRMED: '#bfdbfe',
  SHIPPED: '#ddd6fe',
  DELIVERED: '#bbf7d0',
  CANCELLED: '#fecaca',
  REFUNDED: '#e2e8f0',
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ── Orders tab ───────────────────────────────────────────────────────────────

function OrdersTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Order[]>('/orders')
      .catch(() => [] as Order[])
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      await apiFetch(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>Cargando pedidos...</div>;

  if (orders.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '64px', background: '#fff', borderRadius: '12px' }}>
        <p style={{ color: '#64748b' }}>No hay pedidos aún.</p>
      </div>
    );
  }

  return (
    <div style={{ background: '#fff', borderRadius: '12px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '560px' }}>
        <thead>
          <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>ID</th>
            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Fecha</th>
            <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Total</th>
            <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Estado</th>
            <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order, i) => (
            <tr key={order.id} style={{ borderBottom: i < orders.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
              <td style={{ padding: '12px 16px', fontWeight: 600 }}>#{order.id}</td>
              <td style={{ padding: '12px 16px', color: '#64748b', fontSize: '13px' }}>
                {new Date(order.createdAt).toLocaleDateString('es-AR')}
              </td>
              <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>
                ${parseFloat(String(order.totalAmount)).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </td>
              <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                <span style={{ padding: '3px 10px', borderRadius: '9999px', fontSize: '12px', fontWeight: 600, background: STATUS_COLORS[order.status] || '#e2e8f0', color: '#1e293b' }}>
                  {order.status}
                </span>
              </td>
              <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order.id, e.target.value)}
                  style={{ padding: '4px 8px', borderRadius: '6px', border: '1.5px solid #e2e8f0', fontSize: '13px' }}
                >
                  {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Categories tab ───────────────────────────────────────────────────────────

function CategoriesTab() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    apiFetch<Category[]>('/categories')
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(slugify(val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !slug.trim()) { setError('Nombre y slug son obligatorios.'); return; }
    setSaving(true);
    try {
      const body: Record<string, any> = { name: name.trim(), slug: slug.trim() };
      if (description.trim()) body.description = description.trim();
      if (parentId) body.parentId = parseInt(parentId);
      await apiFetch('/categories', { method: 'POST', body: JSON.stringify(body) });
      setName(''); setSlug(''); setDescription(''); setParentId('');
      toast.success('Categoría creada correctamente');
      load();
    } catch (err: any) {
      const msg = err.message || 'Error al crear la categoría.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, catName: string) => {
    if (!confirm(`¿Eliminar la categoría "${catName}"? Esta acción no se puede deshacer.`)) return;
    try {
      await apiFetch(`/categories/${id}`, { method: 'DELETE' });
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success('Categoría eliminada');
    } catch (err: any) {
      toast.error(err.message || 'Error al eliminar la categoría.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Form */}
      <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Nueva categoría</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: '#374151' }}>
                Nombre <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ej: Frutas y Verduras"
                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: '#374151' }}>
                Slug <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="frutas-y-verduras"
                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box', fontFamily: 'monospace' }}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: '#374151' }}>Descripción</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Opcional"
                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: '#374151' }}>Categoría padre</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box', background: '#fff' }}
              >
                <option value="">Sin padre (raíz)</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          {error && <p style={{ color: '#dc2626', fontSize: '13px', margin: 0 }}>{error}</p>}
          <div>
            <Btn type="submit" disabled={saving}>
              {saving ? 'Guardando...' : 'Crear categoría'}
            </Btn>
          </div>
        </form>
      </div>

      {/* List */}
      <div style={{ background: '#fff', borderRadius: '12px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>Cargando categorías...</div>
        ) : categories.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>No hay categorías creadas aún.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '400px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>ID</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Nombre</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Slug</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Descripción</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat, i) => (
                <tr key={cat.id} style={{ borderBottom: i < categories.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  <td style={{ padding: '12px 16px', color: '#64748b', fontSize: '13px' }}>{cat.id}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: '14px' }}>{cat.name}</td>
                  <td style={{ padding: '12px 16px', fontSize: '13px', fontFamily: 'monospace', color: '#64748b' }}>{cat.slug}</td>
                  <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b' }}>{cat.description || '—'}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <Btn onClick={() => handleDelete(cat.id, cat.name)} variant="red" size="sm">Eliminar</Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<'orders' | 'categories'>('orders');

  useEffect(() => {
    if (!user) { router.replace('/auth/login'); return; }
    if (user.role !== 'ADMIN') { router.replace('/'); return; }
  }, [user, router]);

  if (!user) return <div style={{ textAlign: 'center', padding: '64px' }}>Cargando...</div>;

  const tabs = [
    { key: 'orders', label: 'Pedidos' },
    { key: 'categories', label: 'Categorías' },
  ] as const;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '24px' }}>Panel de administración</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', borderBottom: '2px solid #e2e8f0', paddingBottom: '0' }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 600,
              color: tab === t.key ? '#16a34a' : '#64748b',
              borderBottom: tab === t.key ? '2px solid #16a34a' : '2px solid transparent',
              marginBottom: '-2px',
              transition: 'color 0.15s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && <OrdersTab />}
      {tab === 'categories' && <CategoriesTab />}
    </div>
  );
}
