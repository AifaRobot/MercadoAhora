'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiFetch } from '../../../../../lib/api';
import { ProductForm } from '../../../../../components/ProductForm';
import { useAuth } from '../../../../../context/AuthContext';
import type { Product } from '../../../../../lib/types';

export default function EditProductPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { router.replace('/auth/login'); return; }
    if (user.role !== 'SELLER' && user.role !== 'ADMIN') { router.replace('/'); return; }

    apiFetch<Product>(`/products/${id}/by-id`)
      .then(setProduct)
      .catch((err) => setError(err.message || 'Producto no encontrado'))
      .finally(() => setLoading(false));
  }, [user, router, id]);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '64px' }}>Cargando...</div>;
  }

  if (error || !product) {
    return (
      <div style={{ textAlign: 'center', padding: '64px', color: '#ef4444' }}>
        {error || 'Producto no encontrado'}
      </div>
    );
  }

  return <ProductForm product={product} />;
}
