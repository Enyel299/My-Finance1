# My Finance

App web de finanzas personales (RD$) con cuentas en DOP, USD y EUR, sincronizada en la nube.

**Stack:** React + TypeScript + Vite + Tailwind (PWA) · Supabase (PostgreSQL + Auth + RLS).

## Ejecutar en local

```bash
npm install
cp .env.example .env.local   # luego completa las claves de Supabase
npm run dev
```

Sin claves, la app muestra una pantalla que indica qué falta configurar.

## Estructura

- `src/context` autenticación y tema · `src/components` piezas reutilizables · `src/pages` pantallas · `src/lib` utilidades (Supabase, dinero, errores).
- `supabase/migrations` esquema SQL y políticas RLS (se ejecutan en orden: 0001, 0002).

## Etapas

1. Base, diseño y autenticación (esta)
2. Conectar Supabase y aplicar migraciones
3. Cuentas multimoneda
4. Movimientos, categorías y transferencias
5. Calculadora y tasas de cambio
6. Objetivos, presupuestos, recurrentes y deudas
7. Estadísticas, exportación y respaldo
