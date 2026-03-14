'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ECO_CONFIG } from '../../../lib/ecoScore';
import type { EcoScore, Product } from '../../../lib/types';
import { useCart } from '../../../context/CartContext';
import { Btn } from '../../../components/Btn';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [error, setError] = useState('');

  const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

  useEffect(() => {
    fetch(`${API}/products/${slug}`)
      .then((r) => r.json())
      .then((j) => { setProduct(j.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [slug, API]);

  const handleAddToCart = async () => {
    setAdding(true);
    setError('');
    try {
      await addItem(product!.id, quantity);
      setError('');
      router.push('/cart');
    } catch (err: any) {
      if (err.message?.includes('Unauthorized')) {
        router.push('/auth/login');
      } else {
        setError('Error al agregar al carrito');
      }
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '64px' }}>Cargando...</div>;
  if (!product) return <div style={{ textAlign: 'center', padding: '64px' }}>Producto no encontrado.</div>;

  const price = parseFloat(String(product.price));
  const ecoConfig = ECO_CONFIG[product.ecoScore as EcoScore];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px' }}>
        {/* Images */}
        <div>
          <div style={{ aspectRatio: '1', borderRadius: '12px', overflow: 'hidden', background: '#f1f5f9', marginBottom: '12px' }}>
            {product.images?.[selectedImage] ? (
              <img src={product.images[selectedImage].url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '80px' }}>🛒</div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {product.images.map((img, i) => (
                <img
                  key={img.id}
                  src={img.url}
                  alt=""
                  onClick={() => setSelectedImage(i)}
                  style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer', border: i === selectedImage ? '2px solid #16a34a' : '2px solid transparent' }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div style={{ marginBottom: '16px' }}>
            {ecoConfig && (
              <span style={{ backgroundColor: ecoConfig.color, color: ecoConfig.textColor, padding: '4px 12px', fontSize: '13px', borderRadius: '9999px', fontWeight: 600 }}>
                🌱 {ecoConfig.label}
              </span>
            )}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, margin: '0 0 8px', lineHeight: 1.2 }}>{product.name}</h1>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 16px' }}>
            Vendido por <strong>{product.seller?.username}</strong>
            {product.category && <> · {product.category.name}</>}
          </p>
          <p style={{ fontSize: '36px', fontWeight: 900, color: '#16a34a', margin: '0 0 24px' }}>
            ${price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </p>

          {product.description && (
            <p style={{ color: '#475569', lineHeight: 1.7, marginBottom: '24px', fontSize: '15px' }}>
              {product.description}
            </p>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <label style={{ fontWeight: 600, fontSize: '14px' }}>Cantidad:</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontSize: '18px' }}>-</button>
              <span style={{ fontWeight: 700, minWidth: '32px', textAlign: 'center' }}>{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontSize: '18px' }}>+</button>
            </div>
            <span style={{ color: product.stock > 0 ? '#16a34a' : '#ef4444', fontSize: '13px', fontWeight: 600 }}>
              {product.stock > 0 ? `${product.stock} disponibles` : 'Sin stock'}
            </span>
          </div>

          {error && <p style={{ color: '#ef4444', fontSize: '14px', marginBottom: '8px' }}>{error}</p>}

          <Btn onClick={handleAddToCart} size="lg" fullWidth disabled={adding || product.stock === 0}>
            {adding ? 'Agregando...' : product.stock === 0 ? 'Sin stock' : '🛒 Agregar al carrito'}
          </Btn>
        </div>
      </div>
    </div>
  );
}
