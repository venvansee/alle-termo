-- Alle Termos — Estrutura do banco: usuários (com aprovação), termos, atividades e configuração.
-- Já aplicado no projeto alle-termos. Mantido aqui como registro e para recriar o banco se precisar.

create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '',
  email text not null default '',
  perfil text not null default 'func' check (perfil in ('admin','func')),
  status text not null default 'pendente' check (status in ('pendente','ativo','bloqueado')),
  created_at timestamptz not null default now()
);

create sequence public.termo_seq;
create table public.termos(
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default ('AT-'||lpad(nextval('public.termo_seq')::text,4,'0')),
  dados jsonb not null default '{}'::jsonb,  -- values, status, obs, extras, avisos, empresa, src
  cliente text generated always as (dados->'values'->>'nome_cliente') stored,
  situacao text not null default 'pendente' check (situacao in ('pendente','completo')),
  criado_por uuid references auth.users(id) on delete set null,
  criado_por_nome text,
  atualizado_por_nome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.atividades(
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid default auth.uid(),
  user_nome text,
  acao text not null,
  detalhe text
);

create table public.config(
  id int primary key default 1 check (id=1),
  percentual_padrao text not null default '15%',
  templates jsonb not null default '{}'::jsonb,  -- modelos .docx personalizados (base64)
  updated_at timestamptz default now()
);
insert into public.config(id) values(1);

-- Quem está liberado / quem é admin (usadas nas regras de acesso)
create or replace function public.is_active() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.profiles where id=auth.uid() and status='ativo') $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.profiles where id=auth.uid() and status='ativo' and perfil='admin') $$;

-- Cria o perfil quando nasce um usuário: o primeiro vira admin ativo;
-- quem o admin cria já entra ativo; quem se cadastra sozinho fica pendente.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$
declare primeiro boolean;
begin
  select not exists(select 1 from public.profiles) into primeiro;
  insert into public.profiles(id,nome,email,perfil,status)
  values(new.id, coalesce(new.raw_user_meta_data->>'nome',''), lower(new.email),
    case when primeiro then 'admin' else coalesce(nullif(new.raw_user_meta_data->>'perfil',''),'func') end,
    case when primeiro or (new.raw_user_meta_data->>'criado_por_admin')='true' then 'ativo' else 'pendente' end);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.touch_updated() returns trigger language plpgsql set search_path=public as
$$ begin new.updated_at=now(); return new; end $$;
create trigger termos_touch before update on public.termos for each row execute function public.touch_updated();

-- Regras de acesso (RLS)
alter table public.profiles enable row level security;
alter table public.termos enable row level security;
alter table public.atividades enable row level security;
alter table public.config enable row level security;

create policy "ver proprio ou ativos" on public.profiles for select to authenticated using (id=auth.uid() or public.is_active());
create policy "admin altera perfis" on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "ativos leem termos" on public.termos for select to authenticated using (public.is_active());
create policy "ativos criam termos" on public.termos for insert to authenticated with check (public.is_active());
create policy "ativos editam termos" on public.termos for update to authenticated using (public.is_active()) with check (public.is_active());
create policy "admin exclui termos" on public.termos for delete to authenticated using (public.is_admin());

create policy "ativos registram" on public.atividades for insert to authenticated with check (public.is_active() and user_id=auth.uid());
create policy "admin ve atividades" on public.atividades for select to authenticated using (public.is_admin());

create policy "ativos leem config" on public.config for select to authenticated using (public.is_active());
create policy "admin altera config" on public.config for update to authenticated using (public.is_admin()) with check (public.is_admin());

revoke execute on function public.handle_new_user() from anon, authenticated, public;
grant usage on sequence public.termo_seq to authenticated;
