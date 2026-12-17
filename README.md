# Pastelería Hijitos

Aplicación web de **Pastelería Hijitos** (Cartagena, Valparaíso, Chile): sitio institucional, catálogo de pastelería, cotizador de coctelería/eventos con generación de PDF, carta digital/clásica de sucursal y panel de administración (`/ventas`).

## Stack tecnológico

- **Framework:** Next.js 15 (App Router, Server Actions, Edge Runtime), React 19, TypeScript
- **Estilos:** Tailwind CSS, Radix UI / shadcn/ui
- **Infraestructura Cloudflare:**
  - **Hosting:** Cloudflare Pages (`@cloudflare/next-on-pages`)
  - **Base de datos:** Cloudflare D1 (`pasteleria-db`)
  - **Almacenamiento de archivos:** Cloudflare R2 (`pasteleria-assets`)

## Comandos principales

```bash
npm run dev           # Servidor local en http://localhost:9002
npm run typecheck     # Verificación de tipos TypeScript
npm run build         # Build de producción Next.js
npm run pages:build   # Build para Cloudflare Pages
npm run pages:preview # Vista previa local con Wrangler
```
