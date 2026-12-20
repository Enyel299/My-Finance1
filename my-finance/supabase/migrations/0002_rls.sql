-- My Finance · Migración 0002: seguridad a nivel de fila (RLS)
-- Regla: cada persona solo puede leer y modificar sus propias filas.

-- Tablas del usuario: una sola política "propias" para todas las operaciones.
do $$
declare
  t text;
begin
  foreach t in array array[
    'accounts', 'categories', 'transfers', 'recurring_payments', 'transactions',
    'budgets', 'goals', 'goal_contributions', 'debts', 'debt_payments'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "propias" on public.%I for all to authenticated
         using (user_id = (select auth.uid()))
         with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Perfiles: lectura y edición propias (la creación la hace el trigger de alta).
alter table public.profiles enable row level security;
create policy "perfil_lectura" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "perfil_edicion" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Datos de referencia: solo lectura para usuarios autenticados. Las tasas las escribe el servidor (service role).
alter table public.currencies enable row level security;
create policy "monedas_lectura" on public.currencies for select to authenticated using (true);

alter table public.exchange_rates enable row level security;
create policy "tasas_lectura" on public.exchange_rates for select to authenticated using (true);

-- Sin sesión no se accede a nada.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
