-- My Finance · Migración 0001: esquema base
-- Convenciones:
--   * Montos en enteros (centavos) en la moneda de la cuenta: nunca decimales.
--   * Cada movimiento guarda su tasa y su equivalente en moneda base (DOP) al momento de la operación;
--     esos valores no se recalculan si la tasa cambia después.
--   * Todas las tablas del usuario llevan user_id (por defecto auth.uid()) y se protegen con RLS (0002).

-- ============ Monedas ============
create table public.currencies (
  code     text primary key check (code ~ '^[A-Z]{3}$'),
  name     text not null,
  symbol   text not null,
  decimals smallint not null default 2 check (decimals between 0 and 4)
);

insert into public.currencies (code, name, symbol) values
  ('DOP', 'Peso dominicano', 'RD$'),
  ('USD', 'Dólar estadounidense', 'US$'),
  ('EUR', 'Euro', '€');

-- ============ Perfiles ============
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text,
  base_currency text not null default 'DOP' references public.currencies (code),
  created_at    timestamptz not null default now()
);

-- ============ Cuentas ============
create type public.account_type as enum ('cash', 'bank', 'savings', 'credit_card');

create table public.accounts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 80),
  type            public.account_type not null,
  currency        text not null references public.currencies (code),
  initial_balance bigint not null default 0,  -- en tarjetas de crédito, una deuda inicial va en negativo
  credit_limit    bigint check (credit_limit is null or credit_limit >= 0),
  statement_day   smallint check (statement_day between 1 and 31),    -- día de corte
  payment_due_day smallint check (payment_due_day between 1 and 31),  -- día de pago
  archived        boolean not null default false,
  created_at      timestamptz not null default now(),
  unique (id, user_id),
  unique (id, currency)
);
create index accounts_user_idx on public.accounts (user_id);

-- ============ Categorías ============
create type public.flow_kind as enum ('income', 'expense');

create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  kind       public.flow_kind not null,
  icon       text,
  color      text,
  archived   boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, user_id),
  unique (user_id, name, kind)
);

-- ============ Transferencias ============
create table public.transfers (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  from_account_id uuid not null,
  to_account_id   uuid not null,
  from_amount     bigint not null check (from_amount > 0),  -- en la moneda de la cuenta origen
  to_amount       bigint not null check (to_amount > 0),    -- en la moneda de la cuenta destino
  rate            numeric(20, 8) not null check (rate > 0), -- tasa usada (destino por 1 de origen)
  occurred_on     date not null default current_date,
  note            text,
  created_at      timestamptz not null default now(),
  check (from_account_id <> to_account_id),
  unique (id, user_id),
  foreign key (from_account_id, user_id) references public.accounts (id, user_id),
  foreign key (to_account_id, user_id) references public.accounts (id, user_id)
);

-- ============ Pagos recurrentes ============
create type public.frequency as enum ('weekly', 'monthly', 'yearly');

create table public.recurring_payments (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id     uuid not null,
  category_id    uuid,
  name           text not null check (char_length(name) between 1 and 80),
  kind           public.flow_kind not null default 'expense',
  amount         bigint not null check (amount > 0),
  currency       text not null,
  frequency      public.frequency not null,
  interval_count smallint not null default 1 check (interval_count >= 1),
  next_due       date not null,
  end_on         date,
  active         boolean not null default true,
  created_at     timestamptz not null default now(),
  unique (id, user_id),
  foreign key (account_id, user_id) references public.accounts (id, user_id),
  foreign key (account_id, currency) references public.accounts (id, currency),
  foreign key (category_id, user_id) references public.categories (id, user_id)
);

-- ============ Movimientos ============
create type public.transaction_kind as enum ('income', 'expense', 'transfer_out', 'transfer_in');

create table public.transactions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id    uuid not null,
  category_id   uuid,
  kind          public.transaction_kind not null,
  amount        bigint not null check (amount > 0),           -- en la moneda de la cuenta
  currency      text not null,                                 -- debe coincidir con la cuenta (FK compuesta)
  rate_to_base  numeric(20, 8) not null default 1 check (rate_to_base > 0),  -- tasa congelada al registrar
  base_amount   bigint not null check (base_amount > 0),       -- equivalente en moneda base, congelado
  base_currency text not null default 'DOP' references public.currencies (code),
  occurred_on   date not null default current_date,
  description   text,
  transfer_id   uuid references public.transfers (id) on delete cascade,
  recurring_id  uuid references public.recurring_payments (id) on delete set null,
  created_at    timestamptz not null default now(),
  foreign key (account_id, user_id) references public.accounts (id, user_id),
  foreign key (account_id, currency) references public.accounts (id, currency),
  foreign key (category_id, user_id) references public.categories (id, user_id),
  -- Las transferencias no son ingreso ni gasto: llevan transfer_id y no llevan categoría.
  check ((kind in ('transfer_out', 'transfer_in')) = (transfer_id is not null)),
  check (transfer_id is null or category_id is null)
);
create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc);
create index transactions_account_idx on public.transactions (account_id);

-- Saldo actual de cada cuenta en su moneda original (respeta RLS del usuario que consulta).
create view public.account_balances with (security_invoker = true) as
select
  a.id as account_id,
  a.user_id,
  a.currency,
  a.initial_balance + coalesce(sum(
    case t.kind
      when 'income' then t.amount
      when 'transfer_in' then t.amount
      else -t.amount
    end
  ), 0)::bigint as balance
from public.accounts a
left join public.transactions t on t.account_id = a.id
group by a.id;

-- ============ Presupuestos ============
create table public.budgets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id   uuid not null,
  currency      text not null references public.currencies (code),
  monthly_limit bigint not null check (monthly_limit > 0),
  created_at    timestamptz not null default now(),
  unique (user_id, category_id, currency),
  foreign key (category_id, user_id) references public.categories (id, user_id) on delete cascade
);

-- ============ Objetivos de ahorro ============
create table public.goals (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  currency      text not null references public.currencies (code),
  target_amount bigint not null check (target_amount > 0),
  target_date   date,
  archived      boolean not null default false,
  created_at    timestamptz not null default now(),
  unique (id, user_id)
);

create table public.goal_contributions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal_id        uuid not null,
  amount         bigint not null check (amount <> 0),  -- negativo = retiro
  contributed_on date not null default current_date,
  created_at     timestamptz not null default now(),
  foreign key (goal_id, user_id) references public.goals (id, user_id) on delete cascade
);

-- ============ Deudas ============
create table public.debts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 80),
  creditor        text,
  currency        text not null references public.currencies (code),
  original_amount bigint not null check (original_amount > 0),
  interest_rate   numeric(6, 3) check (interest_rate is null or interest_rate >= 0),
  due_day         smallint check (due_day between 1 and 31),
  status          text not null default 'active' check (status in ('active', 'paid')),
  notes           text,
  created_at      timestamptz not null default now(),
  unique (id, user_id)
);

create table public.debt_payments (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  debt_id        uuid not null,
  amount         bigint not null check (amount > 0),
  paid_on        date not null default current_date,
  transaction_id uuid references public.transactions (id) on delete set null,
  created_at     timestamptz not null default now(),
  foreign key (debt_id, user_id) references public.debts (id, user_id) on delete cascade
);

-- ============ Tasas de cambio (compartidas; solo las escribe el servidor) ============
create table public.exchange_rates (
  id             bigint generated always as identity primary key,
  base_currency  text not null references public.currencies (code),
  quote_currency text not null references public.currencies (code),
  rate           numeric(20, 8) not null check (rate > 0),
  source         text not null,
  fetched_at     timestamptz not null default now(),
  check (base_currency <> quote_currency)
);
create index exchange_rates_latest_idx on public.exchange_rates (base_currency, quote_currency, fetched_at desc);

-- ============ Alta de usuario: perfil + categorías iniciales ============
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'display_name', ''));

  insert into public.categories (user_id, name, kind) values
    (new.id, 'Salario', 'income'),
    (new.id, 'Otros ingresos', 'income'),
    (new.id, 'Alimentación', 'expense'),
    (new.id, 'Transporte', 'expense'),
    (new.id, 'Vivienda', 'expense'),
    (new.id, 'Servicios', 'expense'),
    (new.id, 'Salud', 'expense'),
    (new.id, 'Entretenimiento', 'expense'),
    (new.id, 'Otros gastos', 'expense');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
