# cifrasde.com

Hub público del proyecto **Cifras de España**: red de 12 webs verticales con datos públicos accesibles. Esta landing funciona como enlace en bio de TikTok, YouTube y X.

## Stack

- Next.js 15 (App Router)
- React 19
- TypeScript estricto
- Tailwind CSS 4
- Fuente `geist` (Sans + Mono)

La portada y las páginas legales son estáticas. La ruta dinámica `/p/[slug]` consulta el destino registrado por el panel y responde con una redirección temporal 302. Los cambios y altas del panel se aplican sin desplegar de nuevo.

## Enlaces de publicaciones

Aplicar una sola vez la migración de `supabase/migrations` en el proyecto del panel. Configurar en el servidor `CIFRAS_SUPABASE_URL` y `CIFRAS_SUPABASE_ANON_KEY` con la URL y la clave anónima. La función SQL solo devuelve el destino y los UTM de un slug exacto. No requiere la clave administrativa.

Se admiten las webs de `app/data.ts` y el INE por un enlace histórico. Se conservan la consulta y el fragmento del destino. El origen UTM se toma de una plataforma reconocida en la petición, del referente o del registro, por ese orden. Sin referente puede quedar como rrss. La ruta no instala cookies ni guarda visitas. Un slug desconocido da 404 y una avería del servicio da 503.

Ejecutar `node --experimental-strip-types --test tests/redirect.test.mjs` y `npm run build`. En producción comprobar con `curl -I https://cifrasde.com/p/desempleode-salto-paro-202612` y seguir el destino con `curl -IL`. Al añadir un dominio, revisar la lista permitida.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Build de producción

```bash
npm run build
npm run start
```

## Deploy en Vercel

1. Importa el repo `borjacifu/cifrasde.com` desde el dashboard de Vercel.
2. Framework preset: **Next.js** (autodetectado).
3. Build command: `next build` · Output: `.next` (por defecto). Configura las dos variables anteriores.
4. Project name: `cifrasde-com`.
5. Pulsa **Deploy**.

## Apuntar `cifrasde.com` en Cloudflare DNS

El dominio está registrado en Namecheap y los DNS apuntan a Cloudflare.

En el panel DNS de Cloudflare, sobre la zona `cifrasde.com`:

| Tipo  | Nombre | Contenido            | Proxy        | TTL  |
|-------|--------|----------------------|--------------|------|
| A     | `@`    | `76.76.21.21`        | **DNS only (gris)** | Auto |
| CNAME | `www`  | `cname.vercel-dns.com` | **DNS only (gris)** | Auto |

> El proxy debe ir **en gris** (DNS only) para que Vercel pueda servir directamente y emitir el certificado TLS sin conflictos.

Después, en Vercel → Project → **Settings → Domains**, añade `cifrasde.com` y `www.cifrasde.com`. Vercel verificará el A record y emitirá el certificado automáticamente.

## Estructura

```
cifrasde.com/
├── app/
│   ├── layout.tsx           # metadatos SEO, OG, schema.org
│   ├── page.tsx             # landing completa
│   ├── data.ts              # 12 webs + 37 fuentes
│   ├── globals.css          # tokens y utilidades
│   ├── opengraph-image.tsx  # OG 1200x630 generada
│   ├── icon.tsx             # favicon dinámico
│   ├── sitemap.ts
│   ├── robots.ts
│   └── not-found.tsx
├── next.config.mjs
├── tailwind (v4 vía @import en globals.css)
└── package.json
```

## Las 12 webs de la red

| Dominio              | Tema                                                  |
|----------------------|-------------------------------------------------------|
| autonomosde.com      | Cuota RETA, IRPF por módulos, bonificaciones y afiliación |
| desempleode.com      | Paro registrado, prestaciones, EPA y cobertura        |
| electricidadde.com   | Precio horario de la luz y mix energético             |
| funcionariosde.com   | Retribuciones, subidas, IPC y acuerdos de función pública |
| gasolinade.com       | Precios diarios de carburantes y fiscalidad           |
| impuestosde.com      | Tipos, escalas y recaudación de tributos              |
| oposicionesde.com    | Convocatorias, plazas, grupos EBEP y oferta pública   |
| pensionde.com        | Cuantías y reformas del sistema de pensiones          |
| salariode.com        | Salarios por profesión, sector y CCAA                 |
| subvencionesde.com   | Convocatorias de ayudas públicas (BDNS) y plazos      |
| sueldode.com         | Retribuciones del sector público y cargos electos     |
| viviendade.com       | Precio m², alquiler, hipotecas y Euríbor              |

## Contacto

[hola@cifrasde.com](mailto:hola@cifrasde.com)
