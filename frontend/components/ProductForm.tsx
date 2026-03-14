'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '../lib/api';
import { ECO_CONFIG } from '../lib/ecoScore';
import { Btn } from './Btn';
import type { Category, EcoScore, Product } from '../lib/types';

const ECO_SCORES: EcoScore[] = ['AGROECOLOGICAL', 'ORGANIC', 'ARTISANAL', 'INDUSTRIAL_LOCAL', 'HIGH_IMPACT'];

interface ProductFormProps {
  /** Si se pasa, es modo edición */
  product?: Product;
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEdit = !!product;

  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    stock: product ? String(product.stock) : '',
    ecoScore: (product?.ecoScore ?? 'ORGANIC') as EcoScore,
    categoryId: product?.categoryId ? String(product.categoryId) : '',
  });
  const [images, setImages] = useState<Product['images']>(product?.images ?? []);
  const [uploadingImages, setUploadingImages] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [productId, setProductId] = useState<number | null>(product?.id ?? null);

  const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

  useEffect(() => {
    fetch(`${API}/categories`)
      .then((r) => r.json())
      .then((j) => setCategories(j.data || []))
      .catch(() => {});
  }, [API]);

  const handleNameChange = (name: string) => {
    if (!isEdit) {
      const slug = name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setForm((f) => ({ ...f, name, slug }));
    } else {
      setForm((f) => ({ ...f, name }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const body = {
      name: form.name,
      slug: form.slug,
      description: form.description || undefined,
      price: parseFloat(form.price),
      stock: parseInt(form.stock),
      ecoScore: form.ecoScore,
      categoryId: parseInt(form.categoryId),
    };

    try {
      if (isEdit && productId) {
        await apiFetch(`/products/${productId}`, { method: 'PUT', body: JSON.stringify(body) });
        toast.success('Producto actualizado correctamente');
        router.push('/seller');
      } else {
        const created = await apiFetch<Product>('/products', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        setProductId(created.id);
        if (pendingFiles.length > 0) {
          await uploadFiles(pendingFiles, created.id);
          setPendingFiles([]);
        }
        toast.success('Producto publicado correctamente');
        router.push('/seller');
      }
    } catch (err: any) {
      const msg = err.message || 'Error al guardar';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const uploadFiles = async (files: File[], pid: number) => {
    const session = JSON.parse(localStorage.getItem('mercadoahora_session') || 'null');
    const token = session?.access_token;

    for (const file of files) {
      const objectUrl = URL.createObjectURL(file);
      setUploadingImages((prev) => [...prev, objectUrl]);

      try {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch(`${API}/products/${pid}/images`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error?.message || 'Error al subir imagen');

        setImages((prev) => [...prev, { id: json.data.id, url: json.data.url, isPrimary: json.data.isPrimary }]);
      } catch (err: any) {
        setError(err.message || 'Error al subir imagen');
      } finally {
        setUploadingImages((prev) => prev.filter((u) => u !== objectUrl));
        URL.revokeObjectURL(objectUrl);
      }
    }
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // En modo creación sin producto aún: encolar para subir luego del guardado
    if (!productId) {
      setPendingFiles((prev) => [...prev, ...Array.from(files)]);
      return;
    }

    const session = JSON.parse(localStorage.getItem('mercadoahora_session') || 'null');
    const token = session?.access_token;

    await uploadFiles(Array.from(files), productId);
  };

  const handleDeleteImage = async (imageId: number) => {
    if (!productId) return;
    try {
      await apiFetch(`/products/${productId}/images/${imageId}`, { method: 'DELETE' });
      setImages((prev) => prev.filter((img) => img.id !== imageId));
      toast.success('Imagen eliminada');
    } catch (err: any) {
      const msg = err.message || 'Error al eliminar imagen';
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '24px' }}>
        {isEdit ? 'Editar producto' : 'Nuevo producto'}
      </h1>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div
          style={{
            background: '#fff',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
              Nombre *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
              Slug (URL)
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              required
              style={{ ...inputStyle, color: '#64748b' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
              Descripción
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={4}
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
                Precio (ARS) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
                Stock *
              </label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
              Categoría *
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              required
              style={inputStyle}
            >
              <option value="">Seleccionar categoría</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>
              EcoScore *
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '8px' }}>
              {ECO_SCORES.map((score) => {
                const config = ECO_CONFIG[score];
                return (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, ecoScore: score }))}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: `2px solid ${form.ecoScore === score ? config.color : '#e2e8f0'}`,
                      background: form.ecoScore === score ? config.color : '#fff',
                      color: form.ecoScore === score ? config.textColor : '#64748b',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    🌱 {config.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
              Imágenes *
            </label>

            {(images.length > 0 || pendingFiles.length > 0) && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {/* Previews of pending files (create mode) */}
                {pendingFiles.map((file, i) => (
                  <div key={i} style={{ position: 'relative' }}>
                    <img
                      src={URL.createObjectURL(file)}
                      alt=""
                      style={{ width: '96px', height: '96px', objectFit: 'cover', borderRadius: '8px', border: '2px dashed #94a3b8', opacity: 0.8 }}
                    />
                    <span style={{ position: 'absolute', bottom: '4px', left: '4px', background: '#475569', color: '#fff', fontSize: '9px', fontWeight: 700, padding: '1px 4px', borderRadius: '4px' }}>
                      PENDIENTE
                    </span>
                    <button
                      type="button"
                      onClick={() => setPendingFiles((prev) => prev.filter((_, j) => j !== i))}
                      style={{ position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', borderRadius: '50%', background: '#ef4444', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '12px', lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {images.map((img) => (
                  <div key={img.id} style={{ position: 'relative' }}>
                    <img
                      src={img.url}
                      alt=""
                      style={{
                        width: '96px',
                        height: '96px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: img.isPrimary ? '3px solid #16a34a' : '2px solid #e2e8f0',
                      }}
                    />
                    {img.isPrimary && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '4px',
                          left: '4px',
                          background: '#16a34a',
                          color: '#fff',
                          fontSize: '9px',
                          fontWeight: 700,
                          padding: '1px 4px',
                          borderRadius: '4px',
                        }}
                      >
                        PRINCIPAL
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(img.id)}
                      style={{
                        position: 'absolute',
                        top: '-6px',
                        right: '-6px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '12px',
                        lineHeight: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {uploadingImages.map((url) => (
                  <div
                    key={url}
                    style={{
                      width: '96px',
                      height: '96px',
                      borderRadius: '8px',
                      background: '#f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      color: '#94a3b8',
                      border: '2px dashed #cbd5e1',
                    }}
                  >
                    Subiendo...
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                border: '2px dashed #cbd5e1',
                borderRadius: '10px',
                padding: '24px',
                textAlign: 'center',
                cursor: 'pointer',
                background: '#f8fafc',
              }}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleImageUpload(e.dataTransfer.files);
              }}
            >
              <p style={{ margin: '0 0 4px', fontSize: '32px' }}>📷</p>
              <p style={{ margin: '0 0 4px', fontWeight: 600, fontSize: '14px', color: '#475569' }}>
                Arrastrá imágenes aquí o hacé clic para seleccionar
              </p>
              <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>
                {isEdit
                  ? 'Las imágenes se suben inmediatamente'
                  : pendingFiles.length > 0
                    ? `${pendingFiles.length} imagen${pendingFiles.length > 1 ? 'es' : ''} lista${pendingFiles.length > 1 ? 's' : ''} para subir al guardar`
                    : 'Podés agregar imágenes antes de guardar'}
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => handleImageUpload(e.target.files)}
            />
          </div>
        </div>

        {error && <p style={{ color: '#ef4444', fontWeight: 600, margin: 0 }}>{error}</p>}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            onClick={() => router.push('/seller')}
            style={{
              padding: '12px 24px',
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '15px',
              cursor: 'pointer',
              color: '#475569',
            }}
          >
            Cancelar
          </button>
          <Btn type="submit" size="lg" fullWidth disabled={saving}>
            {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Publicar producto'}
          </Btn>
        </div>
      </form>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1.5px solid #e2e8f0',
  fontSize: '14px',
  boxSizing: 'border-box',
};
