import Link from 'next/link';
import { EcoBadge } from './EcoBadge';
import type { Product } from '../lib/types';

export function ProductCard({ product }: { product: Product }) {
  const primaryImage = product.images?.find((i) => i.isPrimary) || product.images?.[0];
  const price = typeof product.price === 'number' ? product.price : parseFloat(String(product.price));

  return (
    <Link href={`/products/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className="product-card" style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', cursor: 'pointer' }}>
        <div style={{ aspectRatio: '4/3', overflow: 'hidden', background: '#f1f5f9' }}>
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>
              🛒
            </div>
          )}
        </div>
        <div style={{ padding: '12px' }}>
          <EcoBadge score={product.ecoScore} />
          <h3 style={{ margin: '8px 0 4px', fontSize: '15px', fontWeight: 600, lineHeight: 1.3 }}>
            {product.name}
          </h3>
          <p style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#16a34a' }}>
            ${price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </p>
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
            por {product.seller?.username}
          </p>
        </div>
      </div>
    </Link>
  );
}
