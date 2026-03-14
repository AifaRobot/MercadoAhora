# MercadoAhora

Marketplace digital enfocado en productos de origen nacional argentino, especialmente aquellos vinculados a producción agroecológica, orgánica, artesanal y sustentable. Conecta productores locales con consumidores que valoran la calidad, la producción responsable y el cuidado del ecosistema.

---

## Descripción general

MercadoAhora permite a vendedores publicar sus productos y a compradores descubrirlos, filtrarlos y comprarlos. El diferencial de la plataforma es el sistema **EcoScore**, que clasifica cada producto según su impacto ambiental y otorga mayor visibilidad a los más sustentables.

**Funcionalidades principales:**

- Registro de usuarios compradores y vendedores
- Panel de vendedores para gestión de productos con imágenes
- Buscador y filtros por categoría y EcoScore
- Carrito de compras y sistema de pedidos
- Pago con MercadoPago (Checkout Pro)
- Panel administrativo para gestión de órdenes y usuarios
- Diseño responsive (mobile-first)

---

## Sistema EcoScore

Cada producto tiene una clasificación ambiental visible en toda la plataforma:

| EcoScore           | Color       | Descripción               |
| ------------------ | ----------- | ------------------------- |
| `AGROECOLOGICAL`   | Verde claro | Agroecológico certificado |
| `ORGANIC`          | Verde       | Orgánico / Natural        |
| `ARTISANAL`        | Amarillo    | Artesanal nacional        |
| `INDUSTRIAL_LOCAL` | Naranja     | Industrial nacional       |
| `HIGH_IMPACT`      | Rojo        | Mayor impacto ambiental   |

Los productos más sustentables aparecen primero en los resultados de búsqueda.

---

## Tecnologías

### Backend

| Tecnología       | Versión | Uso                                                                                         |
| ---------------- | ------- | ------------------------------------------------------------------------------------------- |
| **NestJS**       | 11      | Framework principal. Módulos, inyección de dependencias, guards y decoradores.              |
| **Fastify**      | 5       | Adaptador HTTP. Más performante que Express, con soporte multipart para subida de imágenes. |
| **Prisma**       | 7       | ORM con tipado fuerte generado desde el schema. Migraciones y queries tipadas.              |
| **PostgreSQL**   | 16      | Base de datos relacional principal.                                                         |
| **JWT + bcrypt** | —       | Autenticación sin estado con roles (BUYER, SELLER, ADMIN).                                  |
| **Cloudinary**   | —       | Almacenamiento de imágenes de productos en la nube.                                         |
| **MercadoPago**  | —       | Pasarela de pagos. Checkout Pro con redirección.                                            |

### Frontend

| Tecnología       | Versión | Uso                                                                       |
| ---------------- | ------- | ------------------------------------------------------------------------- |
| **Next.js**      | 16      | Framework React con App Router. Server components para SEO y performance. |
| **React**        | 19      | UI components con hooks.                                                  |
| **Tailwind CSS** | v4      | Estilos utility-first con variables CSS nativas.                          |
| **TypeScript**   | 5       | Tipado estático en todo el frontend.                                      |

### Infraestructura

| Tecnología         | Uso                                                              |
| ------------------ | ---------------------------------------------------------------- |
| **Docker Compose** | Orquesta los servicios con perfiles `dev` y `prod`.              |
| **Docker**         | Contenedores independientes para backend, frontend y PostgreSQL. |

---

## Arquitectura

```
frontend (Next.js)  →  HTTP/REST  →  backend (NestJS + Fastify)
                                              |
                          +-------------------+-------------------+
                          |                                       |
                     PostgreSQL                             Cloudinary
                     (via Prisma)                        (imágenes productos)
```

### Módulos del backend

| Módulo       | Descripción                                                                |
| ------------ | -------------------------------------------------------------------------- |
| `auth`       | Registro, login y JWT. Roles: BUYER, SELLER, ADMIN.                        |
| `users`      | Gestión de usuarios (solo ADMIN).                                          |
| `categories` | Categorías de productos. Lectura pública, escritura solo ADMIN.            |
| `products`   | CRUD de productos con EcoScore. Subida y eliminación de imágenes.          |
| `cart`       | Carrito de compras por usuario autenticado.                                |
| `orders`     | Pedidos creados desde el carrito. Historial del comprador y gestión ADMIN. |
| `payments`   | Integración MercadoPago. Creación de preferencias y webhook.               |
| `seller`     | Perfil de vendedor. Verificación por ADMIN.                                |

Todas las respuestas del backend se envuelven en `{ data: ... }`. Los errores retornan `{ error: { message, status, path, timestamp } }`.

### Páginas del frontend

| Ruta                         | Descripción                                                        |
| ---------------------------- | ------------------------------------------------------------------ |
| `/`                          | Home con hero, EcoScore legend, categorías y productos destacados. |
| `/products`                  | Listado con filtros por búsqueda, categoría y EcoScore.            |
| `/products/[slug]`           | Detalle de producto con galería de imágenes y carrito.             |
| `/cart`                      | Carrito con resumen y totales.                                     |
| `/checkout`                  | Formulario de dirección y pago con MercadoPago.                    |
| `/orders/[id]`               | Detalle y resultado del pedido tras el pago.                       |
| `/auth/login`                | Inicio de sesión.                                                  |
| `/auth/register`             | Registro con selección de rol (comprador o vendedor).              |
| `/seller`                    | Dashboard del vendedor con tabla de productos.                     |
| `/seller/products/new`       | Formulario para publicar un nuevo producto.                        |
| `/seller/products/[id]/edit` | Edición de producto existente con gestión de imágenes.             |
| `/admin`                     | Panel administrativo con gestión de órdenes.                       |

---

## Modelo de datos

```
User (BUYER | SELLER | ADMIN)
 ├── SellerProfile
 ├── Product (ecoScore, images)
 │    └── ProductImage
 ├── CartItem → Product
 └── Order
      ├── OrderItem → Product
      └── Payment
Category
 └── Product
```

---

## Cómo correr el proyecto

### Con Docker (recomendado)

```bash
docker compose --profile dev up --build
```

Levanta PostgreSQL, backend (puerto 8000) y frontend (puerto 3000). En el primer inicio crea las tablas automáticamente con `prisma db push`.

### Sin Docker

**Backend:**

```bash
cd backend
# Configurar .env con DATABASE_URL, JWT_SECRET, CLOUDINARY_*, MERCADOPAGO_ACCESS_TOKEN
npx prisma generate
npx prisma db push
npm run start:dev
```

**Frontend:**

```bash
cd frontend
# Configurar .env.local con NEXT_PUBLIC_API_URL
npm run dev
```

---

## Variables de entorno

### Backend (`backend/.env`)

```env
DATABASE_URL=postgresql://admin:admin123@127.0.0.1:5432/mercadoahora
JWT_SECRET=tu_secreto
JWT_EXPIRES_IN=1d
PORT=8000
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
MERCADOPAGO_ACCESS_TOKEN=APP_USR-...
FRONTEND_URL=http://localhost:3000
# MP_WEBHOOK_URL=https://tu-dominio.ngrok.io/api/payments/webhook
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

---

## Comandos útiles

```bash
# Base de datos
cd backend && npx prisma generate        # regenerar cliente tras cambios en schema
cd backend && npx prisma db push         # sincronizar schema con la DB (dev)
cd backend && npx prisma migrate dev     # crear migración formal
cd backend && npx prisma studio          # abrir UI de base de datos

# Backend
cd backend && npm run start:dev          # modo watch
cd backend && npm run build              # compilar TypeScript
cd backend && npm run test               # tests unitarios

# Frontend
cd frontend && npm run dev               # servidor de desarrollo (puerto 3000)
cd frontend && npm run build             # build de producción
cd frontend && npm run lint              # ESLint
```

---

## Roles y permisos

| Acción                | BUYER | SELLER | ADMIN |
| --------------------- | ----- | ------ | ----- |
| Ver productos         | ✅    | ✅     | ✅    |
| Agregar al carrito    | ✅    | ✅     | ✅    |
| Crear pedidos         | ✅    | ✅     | ✅    |
| Publicar productos    | ❌    | ✅     | ✅    |
| Gestionar categorías  | ❌    | ❌     | ✅    |
| Ver todos los pedidos | ❌    | ❌     | ✅    |
| Gestionar usuarios    | ❌    | ❌     | ✅    |
| Verificar vendedores  | ❌    | ❌     | ✅    |

---

## Capturas

### Home

![Home](readme/images/image-1.png)

### Diseño mobile-first

![Mobile](readme/images/image-12.png)

### Inicio de sesión

![Inicio de sesión](readme/images/image-2.png)

### Registro

![Registro](readme/images/image-3.png)

### Listado de productos

![Productos](readme/images/image-8.png)

### Detalle de producto

![Detalle de producto](readme/images/image-9.png)

### Carrito

![Carrito](readme/images/image-5.png)

### Panel del vendedor

![Mi tienda](readme/images/image-6.png)

### Publicar producto

![Publicar producto](readme/images/image-7.png)

### Panel de administración — Pedidos

![Admin pedidos](readme/images/image-10.png)

### Panel de administración — Categorías

![Admin categorías](readme/images/image-11.png)
