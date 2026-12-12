# Café La Esquina · landing de práctica

Landing sencilla en React (Vite) para una cafetería de barrio ficticia, con formulario de contacto que guarda los mensajes en Supabase.

## Desarrollo

```bash
npm install
npm run dev
```

Variables opcionales (ver `.env.example`): `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Si no se definen, se usan las del proyecto de práctica.

## Formulario de contacto

Los envíos van a la tabla `public.contact_messages` (migración en `supabase/migrations/`). La tabla tiene RLS activada y solo una política: el rol `anon` puede **insertar**; nadie puede leer, editar ni borrar con la clave pública. Los mensajes se consultan desde el panel de Supabase.

## Despliegue

`.github/workflows/deploy.yml` construye y publica en GitHub Pages en cada push a `main`.

## Otros proyectos en este repositorio

- [`glamping-inspira/`](glamping-inspira/README.md): catálogo de domos y excursiones con buscador para Glamping Inspira (React + Tailwind + localStorage). Se publica en `/glamping/`.
