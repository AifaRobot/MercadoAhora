'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ECO_CONFIG } from '../../lib/ecoScore';
import type { EcoScore, Product, Category } from '../../lib/types';
import { useCart } from '../../context/CartContext';
import { Btn } from '../../components/Btn';

const ECO_SCORES: EcoScore[] = ['AGROECOLOGICAL', 'ORGANIC', 'ARTISANAL', 'INDUSTRIAL_LOCAL', 'HIGH_IMPACT'];

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addItem } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState<number | null>(null);

  const search = searchParams.get('search') || '';
  const categoryId = searchParams.get('categoryId') || '';
  const ecoScore = searchParams.get('ecoScore') || '';
  const page = parseInt(searchParams.get('page') || '1');

  const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (categoryId) params.set('categoryId', categoryId);
      if (ecoScore) params.set('ecoScore', ecoScore);
      params.set('page', String(page));
      params.set('limit', '20');

      const res = await fetch(`${API}/products?${params}`);
      const json = await res.json();
      setProducts(json.data?.products || []);
      setPagination(json.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, ecoScore, page, API]);

  useEffect(() => {
    fetch(`${API}/categories`)
      .then((r) => r.json())
      .then((j) => setCategories(j.data || []))
      .catch(() => {});
  }, [API]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    router.push(`/products?${params}`);
  };

  const handleAddToCart = async (productId: number) => {
    setAdding(productId);
    try {
      await addItem(productId, 1);
    } catch (err: any) {
      if (err.message?.includes('Unauthorized')) {
        router.push('/auth/login');
      }
    } finally {
      setAdding(null);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '24px' }}>Productos</h1>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px', padding: '16px', background: '#fff', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <input
          type="text"
          placeholder="Buscar..."
          defaultValue={search}
          onKeyDown={(e) => { if (e.key === 'Enter') updateFilter('search', (e.target as HTMLInputElement).value); }}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', minWidth: '200px' }}
        />

        <select
          value={categoryId}
          onChange={(e) => updateFilter('categoryId', e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px' }}
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </select>

        <select
          value={ecoScore}
          onChange={(e) => updateFilter('ecoScore', e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px' }}
        >
          <option value="">Todos los EcoScores</option>
          {ECO_SCORES.map((score) => (
            <option key={score} value={score}>{ECO_CONFIG[score].label}</option>
          ))}
        </select>

        {(search || categoryId || ecoScore) && (
          <button
            onClick={() => router.push('/products')}
            style={{ padding: '8px 12px', borderRadius: '8px', background: '#fee2e2', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '14px' }}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '16px' }}>
        {pagination.total} producto{pagination.total !== 1 ? 's' : ''} encontrado{pagination.total !== 1 ? 's' : ''}
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px', color: '#94a3b8' }}>Cargando...</div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px', color: '#94a3b8' }}>
          <p style={{ fontSize: '48px', margin: '0 0 16px' }}>🔍</p>
          <p>No se encontraron productos.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
          {products.map((product) => {
            const primaryImage = product.images?.find((i) => i.isPrimary) || product.images?.[0];
            const price = parseFloat(String(product.price));
            const ecoConfig = ECO_CONFIG[product.ecoScore as EcoScore];
            return (
              <div key={product.id} className="product-card" style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', position: 'relative' }}>
                <Link href={`/products/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div style={{ aspectRatio: '4/3', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {primaryImage ? (
                      <img src={primaryImage.url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '48px' }}>🛒</span>
                    )}
                  </div>
                  <div style={{ padding: '12px 12px 8px' }}>
                    {ecoConfig && (
                      <span style={{ backgroundColor: ecoConfig.color, color: ecoConfig.textColor, padding: '2px 8px', fontSize: '11px', borderRadius: '9999px', fontWeight: 600 }}>
                        🌱 {ecoConfig.label}
                      </span>
                    )}
                    <h3 style={{ margin: '8px 0 4px', fontSize: '15px', fontWeight: 600 }}>{product.name}</h3>
                    <p style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#16a34a' }}>
                      ${price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </Link>
                <div style={{ padding: '0 12px 12px' }}>
                  <Btn onClick={() => handleAddToCart(product.id)} size="sm" fullWidth disabled={adding === product.id || product.stock === 0}>
                    {adding === product.id ? 'Agregando...' : product.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
                  </Btn>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '32px' }}>
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => updateFilter('page', String(p))}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1.5px solid #e2e8f0',
                background: p === pagination.page ? '#16a34a' : '#fff',
                color: p === pagination.page ? '#fff' : '#1e293b',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14px',
              }}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
