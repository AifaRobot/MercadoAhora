'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ProductForm } from '../../../../components/ProductForm';
import { useAuth } from '../../../../context/AuthContext';

export default function NewProductPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) { router.replace('/auth/login'); return; }
    if (user.role !== 'SELLER' && user.role !== 'ADMIN') router.replace('/');
  }, [user, router]);

  if (!user) return null;

  return <ProductForm />;
}
