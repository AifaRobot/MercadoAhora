import Link from 'next/link';
import { ECO_CONFIG } from '../lib/ecoScore';
import type { EcoScore, Product, Category } from '../lib/types';

async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/products?limit=8`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data?.products || [];
  } catch {
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/categories`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [products, categories] = await Promise.all([getFeaturedProducts(), getCategories()]);

  return (
    <>
      <style>{`
        .hero-section { padding: 80px 16px; }
        .hero-subtitle { font-size: 18px; }
        .hero-buttons { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
        .hero-btn { padding: 14px 28px; font-size: 16px; transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease; }
        .hero-btn:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 8px 20px rgba(0,0,0,0.2); }
        .hero-btn:active { transform: scale(0.97); box-shadow: none; }

        .eco-grid { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
        .eco-card { min-width: 160px; padding: 12px 20px; }

        .section-padding { padding: 48px 16px; }
        .section-padding-sm { padding: 32px 16px; }

        .products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 20px;
        }

        .categories-row { display: flex; gap: 10px; flex-wrap: wrap; }

        @media (max-width: 480px) {
          .hero-section { padding: 48px 16px; }
          .hero-subtitle { font-size: 15px; }
          .hero-btn { padding: 12px 20px; font-size: 15px; width: 100%; text-align: center; }
          .hero-buttons { flex-direction: column; align-items: stretch; padding: 0 16px; }

          .eco-card { min-width: calc(50% - 6px); flex: 1 1 calc(50% - 6px); padding: 10px 8px; }

          .section-padding { padding: 32px 16px; }
          .section-padding-sm { padding: 24px 16px; }

          .products-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }

          .categories-row { gap: 8px; }
        }

        @media (max-width: 320px) {
          .products-grid { grid-template-columns: 1fr; }
          .eco-card { min-width: 100%; }
        }
      `}</style>

      <div>
        {/* Hero */}
        <section
          className="hero-section"
          style={{
            background: 'linear-gradient(135deg, #14532d 0%, #166534 50%, #15803d 100%)',
            color: '#fff',
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ fontSize: 'clamp(28px, 5vw, 56px)', fontWeight: 900, margin: '0 0 16px', lineHeight: 1.1 }}>
              🌿 Productos argentinos<br />para un consumo consciente
            </h1>
            <p className="hero-subtitle" style={{ opacity: 0.9, margin: '0 0 32px', lineHeight: 1.6 }}>
              Conectamos productores locales sustentables con consumidores que valoran el origen y el impacto ambiental.
            </p>
            <div className="hero-buttons">
              <Link
                href="/products"
                className="hero-btn"
                style={{
                  background: '#fff',
                  color: '#16a34a',
                  borderRadius: '9999px',
                  textDecoration: 'none',
                  fontWeight: 700,
                }}
              >
                Ver productos
              </Link>
              <Link
                href="/auth/register?role=SELLER"
                className="hero-btn"
                style={{
                  background: 'transparent',
                  color: '#fff',
                  borderRadius: '9999px',
                  textDecoration: 'none',
                  fontWeight: 700,
                  border: '2px solid rgba(255,255,255,0.6)',
                }}
              >
                Vender mis productos
              </Link>
            </div>
          </div>
        </section>

        {/* EcoScore */}
        <section className="section-padding" style={{ background: '#f0fdf4' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ textAlign: 'center', fontSize: 'clamp(20px, 4vw, 24px)', fontWeight: 700, marginBottom: '8px' }}>
              Sistema EcoScore
            </h2>
            <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '28px', fontSize: '14px' }}>
              Conocé el impacto ambiental de cada producto de un vistazo
            </p>
            <div className="eco-grid">
              {(Object.entries(ECO_CONFIG) as [EcoScore, typeof ECO_CONFIG[EcoScore]][]).map(([key, config]) => (
                <div
                  key={key}
                  className="eco-card"
                  style={{
                    background: config.color,
                    color: config.textColor,
                    borderRadius: '12px',
                    textAlign: 'center',
                    fontWeight: 600,
                  }}
                >
                  <div style={{ fontSize: '22px', marginBottom: '4px' }}>🌱</div>
                  <div style={{ fontSize: '12px', lineHeight: 1.3 }}>{config.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        {categories.length > 0 && (
          <section className="section-padding-sm">
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
              <h2 style={{ fontSize: 'clamp(18px, 4vw, 24px)', fontWeight: 700, marginBottom: '16px' }}>Categorías</h2>
              <div className="categories-row">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?categoryId=${cat.id}`}
                    style={{
                      padding: '8px 16px',
                      background: '#fff',
                      borderRadius: '9999px',
                      border: '1.5px solid #e2e8f0',
                      textDecoration: 'none',
                      color: '#1e293b',
                      fontWeight: 500,
                      fontSize: '14px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Featured products */}
        <section className="section-padding-sm" style={{ paddingBottom: '64px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: 'clamp(18px, 4vw, 24px)', fontWeight: 700, margin: 0 }}>Productos destacados</h2>
              <Link href="/products" style={{ color: '#16a34a', textDecoration: 'none', fontWeight: 600, fontSize: '14px', whiteSpace: 'nowrap' }}>
                Ver todos →
              </Link>
            </div>

            {products.length > 0 ? (
              <div className="products-grid">
                {products.map((product) => {
                  const primaryImage = product.images?.find((i) => i.isPrimary) || product.images?.[0];
                  const price = parseFloat(String(product.price));
                  const ecoConfig = ECO_CONFIG[product.ecoScore as EcoScore];
                  return (
                    <Link key={product.id} href={`/products/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <div className="product-card" style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', height: '100%' }}>
                        <div style={{ aspectRatio: '4/3', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          {primaryImage ? (
                            <img src={primaryImage.url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <span style={{ fontSize: '40px' }}>🛒</span>
                          )}
                        </div>
                        <div style={{ padding: '10px' }}>
                          {ecoConfig && (
                            <span style={{
                              backgroundColor: ecoConfig.color,
                              color: ecoConfig.textColor,
                              padding: '2px 7px',
                              fontSize: '10px',
                              borderRadius: '9999px',
                              fontWeight: 600,
                              display: 'inline-block',
                            }}>
                              🌱 {ecoConfig.label}
                            </span>
                          )}
                          <h3 style={{ margin: '6px 0 4px', fontSize: '14px', fontWeight: 600, lineHeight: 1.3 }}>{product.name}</h3>
                          <p style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#16a34a' }}>
                            ${price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '48px 16px', color: '#94a3b8' }}>
                <p style={{ fontSize: '40px', margin: '0 0 12px' }}>🌱</p>
                <p style={{ marginBottom: '16px' }}>Próximamente los primeros productos sustentables.</p>
                <Link href="/auth/register?role=SELLER" style={{ color: '#16a34a', fontWeight: 600 }}>
                  ¿Sos productor? Publicá tus productos →
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
