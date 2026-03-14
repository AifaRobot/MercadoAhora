# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MercadoAhora — a marketplace for eco-friendly and sustainable products. The stack is:
- **Backend**: NestJS 11 + Fastify + Prisma 7 + PostgreSQL
- **Frontend**: Next.js 16 + React 19 + TypeScript + Tailwind CSS v4
- **Infrastructure**: Docker Compose with `dev` and `prod` profiles

## Commands

### Docker (recommended for full-stack dev)
```bash
docker compose --profile dev up --build   # start all services in dev mode
docker compose --profile prod up --build  # start all services in prod mode
```

### Backend (`cd backend`)
```bash
npm run start:dev    # watch mode (tsc --watch)
npm run start:prod   # production (node dist/main)
npm run build        # compile
npm run lint         # ESLint --fix
npm run test         # jest unit tests
npm run test:e2e     # jest e2e tests
npm run test:cov     # coverage
```

### Frontend (`cd frontend`)
```bash
npm run dev     # Next.js dev server (port 3000)
npm run build   # production build
npm run start   # start production build
npm run lint    # ESLint
```

### Prisma (`cd backend`)
```bash
npx prisma migrate dev       # create and apply a new migration
npx prisma migrate deploy    # apply pending migrations (production)
npx prisma generate          # regenerate client after schema changes
npx prisma studio            # open Prisma Studio UI
```

> **Note**: In dev Docker, the container runs `prisma db push` (no migration files). In prod, it runs `prisma migrate deploy`.

## Architecture

### Backend Module Structure

Modules: `auth`, `users`, `categories`, `products`, `cart`, `orders`, `seller`, `payments`. Each has `controller`, `service`, `module`, and `dto/` files.

**Global middleware** registered in `main.ts`:
- `ResponseWrapperInterceptor` — wraps every response body as `{ data: <payload> }`
- `OptionalJwtInterceptor` — validates JWT on any request that includes `Authorization: Bearer <token>` (throws 401 on invalid/expired tokens)
- `ClassSerializerInterceptor` — enforces `@Expose()` on response DTOs (`excludeExtraneousValues: true`)
- `GlobalHttpExceptionFilter` — normalizes error responses as `{ error: { message, status, path, timestamp } }`
- `ValidationPipe` — strips unknown fields (`whitelist: true`), rejects them (`forbidNonWhitelisted`), auto-transforms to DTO types.

**Auth pattern**: `JwtAuthGuard` applied per-controller. JWT payload is `{ sub: userId, username, email, role }`. Roles: `BUYER`, `SELLER`, `ADMIN`. Role enforcement via `@Roles()` decorator + `RolesGuard`. Child modules must NOT import `JwtModule` — `AuthModule` registers it globally.

**Response DTOs**: All service methods return `plainToInstance(ResponseXxxDto, data, { excludeExtraneousValues: true })`. DTOs must use `@Expose()` on each field.

### Key Backend Files

| File | Purpose |
|------|---------|
| `src/prisma.service.ts` | Prisma client singleton |
| `src/common/serialize.ts` | Serialization helpers |
| `src/auth/roles.decorator.ts` | `@Roles(...roles)` decorator |
| `src/auth/roles.guard.ts` | `RolesGuard` — checks JWT role against required roles |

### Database Schema

- `User` — roles: `BUYER`, `SELLER`, `ADMIN`
- `User` ↔ `SellerProfile` (one-to-one, optional)
- `User` ↔ `Product` (one-to-many, `sellerId`)
- `User` ↔ `Order` (one-to-many, `buyerId`)
- `User` ↔ `CartItem` (one-to-many)
- `Category` — hierarchical self-relation (`parentId`)
- `Category` ↔ `Product` (one-to-many)
- `Product` ↔ `ProductImage` (one-to-many, cascade delete)
- `Product` ↔ `CartItem` (one-to-many, cascade delete)
- `Product` ↔ `OrderItem` (one-to-many)
- `Order` ↔ `OrderItem` (one-to-many, cascade delete)
- `Order` ↔ `Payment` (one-to-one)
- Soft delete: `Product.isDeleted`

**Enums**:
- `UserRole`: `BUYER`, `SELLER`, `ADMIN`
- `EcoScore`: `AGROECOLOGICAL`, `ORGANIC`, `ARTISANAL`, `INDUSTRIAL_LOCAL`, `HIGH_IMPACT`
- `OrderStatus`: `PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REFUNDED`
- `PaymentStatus`: `PENDING`, `APPROVED`, `REJECTED`, `REFUNDED`

Prisma client is generated into `src/generated/prisma/` (not `node_modules`). After any schema change, run `npx prisma generate`.

### Frontend Architecture

**Framework**: Next.js 16 with App Router (`app/` directory). TypeScript throughout.

**App routes** (`frontend/app/`):
- `/` — home / product listing
- `/products/[slug]` — product detail
- `/cart` — shopping cart
- `/checkout` — checkout flow with MercadoPago redirect
- `/orders/[id]` — order detail and payment result
- `/auth/login`, `/auth/register` — public auth pages
- `/seller/` — seller dashboard (SELLER, ADMIN)
- `/admin/` — admin panel with tabs: orders management + categories CRUD (ADMIN only)

**HTTP client**: `lib/api.ts` exports `apiFetch<T>(path, options)`:
- Reads `NEXT_PUBLIC_API_URL` from env (default `http://localhost:8000/api`)
- Auto-attaches `Authorization: Bearer <token>` from `localStorage.mercadoahora_session`
- On 401 response, clears session and redirects to `/auth/login`
- All backend responses return `{ data: ... }` — `apiFetch` unwraps and returns `json.data`

**Auth state**: `context/AuthContext.tsx` — `AuthProvider` wraps the app. Session stored in `localStorage` as `mercadoahora_session` (`{ access_token, user }`). Use `useAuth()` to access `session`, `user`, `login`, `logout`, `isLoading`.

**Types**: `lib/types.ts` — `User`, `Session`, `Product`, `ProductImage`, `Category`, `CartItem`, `Order`, `UserRole`, `EcoScore`.

**Shared components** (`components/`): `Header`, `ProductCard`, `ProductForm`, `EcoBadge`, `Btn`.

**`Btn` component** (`components/Btn.tsx`): universal button/link with hover animation (CSS class `btn-primary` in `globals.css`).
- Renders as `<Link>` when `href` is provided, otherwise as `<button>`
- `variant`: `green` (default) | `blue` | `gray` | `blue-soft` | `red`
- `size`: `sm` | `md` (default) | `lg`
- Props: `fullWidth`, `rounded`, `disabled`, `type`, `onClick`
- Use `green`/`blue` for primary CTAs (solid bg, white text); `gray`/`blue-soft`/`red` for table actions (light bg, colored text)

**Toast notifications**: `sonner` library. `<Toaster position="top-right" richColors />` is mounted in `app/layout.tsx`. Import `toast` from `'sonner'` and call `toast.success()` / `toast.error()` in any client component.

**CSS utility classes** (`app/globals.css`):
- `.btn-primary` — hover animation for `Btn` (translateY + scale + box-shadow)
- `.product-card` — hover animation for product cards (translateY + box-shadow)
- `.nav-link` — hover animation for header nav links (background + translateY)

## Environment Variables

### Backend (`.env`)
```
DATABASE_URL=postgresql://admin:admin123@127.0.0.1:5432/mercadoahora
JWT_SECRET=your-secret
JWT_EXPIRES_IN=1d
PORT=8000
NODE_ENV=development
```

### Frontend (`.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

> **Note**: There is no separate `.env.docker` file. A single `backend/.env` is used for both Docker and local. For Docker, `DATABASE_URL` must use `postgres` as the host (the Docker service name). For local dev outside Docker, change it to `127.0.0.1`.
