-- Mapa de Palco Online: contas, leads e mapas salvos.
-- Rode uma vez no Supabase, em SQL Editor > New query > Run. Pode ser rodado de novo sem apagar dados.

-- 1. Cadastro de cada pessoa (os leads) --------------------------------------
create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) between 3 and 120),
  nascimento date not null check (nascimento > '1900-01-01'),
  cidade text not null check (char_length(cidade) between 2 and 80),
  uf text not null check (char_length(uf) = 2),
  mercados text[] not null check (cardinality(mercados) between 1 and 12),
  mercado_outro text check (char_length(mercado_outro) <= 80),
  profissao text not null check (char_length(profissao) between 2 and 80),
  profissao_outra text check (char_length(profissao_outra) <= 80),
  email text not null,
  whatsapp text not null check (whatsapp ~ '^\+[0-9]{8,15}$'),
  origem text not null check (char_length(origem) between 2 and 40),
  origem_outra text check (char_length(origem_outra) <= 80),
  aceita_mensagens boolean not null default false,
  aceite_em timestamptz,          -- quando autorizou as mensagens
  aceite_texto text check (char_length(aceite_texto) <= 400), -- frase que a pessoa leu ao autorizar
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 2. Mapas salvos ------------------------------------------------------------
create table if not exists public.mapas (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (id ~ '^[a-z0-9]{3,12}$'),
  nome text not null check (char_length(nome) <= 200),
  dados jsonb not null check (octet_length(dados::text) <= 600000),
  rev bigint not null default 1,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, id)
);

-- 3. Segurança: cada pessoa só enxerga o que é dela --------------------------
alter table public.perfis enable row level security;
alter table public.mapas enable row level security;

drop policy if exists "ver o próprio perfil" on public.perfis;
create policy "ver o próprio perfil" on public.perfis for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "editar o próprio perfil" on public.perfis;
create policy "editar o próprio perfil" on public.perfis for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists "usar os próprios mapas" on public.mapas;
create policy "usar os próprios mapas" on public.mapas for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.perfis, public.mapas from anon, authenticated;
grant select on public.perfis to authenticated;
grant update (nome, nascimento, cidade, uf, mercados, mercado_outro, profissao, profissao_outra, whatsapp, origem, origem_outra, aceita_mensagens, aceite_texto) on public.perfis to authenticated;
grant select, insert, update, delete on public.mapas to authenticated;

-- 4. Data e registro da autorização de mensagens (sempre pelo relógio do banco)
create or replace function public.perfil_datas() returns trigger language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  if not new.aceita_mensagens then new.aceite_em := null; new.aceite_texto := null;
  elsif tg_op = 'INSERT' or not old.aceita_mensagens then new.aceite_em := now();
  else new.aceite_em := old.aceite_em; new.aceite_texto := old.aceite_texto;
  end if;
  return new;
end $$;
drop trigger if exists perfil_datas on public.perfis;
create trigger perfil_datas before insert or update on public.perfis for each row execute function public.perfil_datas();

-- 5. Ao criar a conta, cria o perfil com as respostas do formulário ----------
create or replace function public.criar_perfil() returns trigger language plpgsql security definer set search_path = '' as $$
declare d jsonb := new.raw_user_meta_data;
begin
  insert into public.perfis (id, nome, nascimento, cidade, uf, mercados, mercado_outro, profissao, profissao_outra, email, whatsapp, origem, origem_outra, aceita_mensagens, aceite_texto)
  values (new.id, d->>'nome', (d->>'nascimento')::date, d->>'cidade', d->>'uf',
    array(select jsonb_array_elements_text(d->'mercados')), d->>'mercado_outro', d->>'profissao', d->>'profissao_outra',
    new.email, d->>'whatsapp', d->>'origem', d->>'origem_outra', coalesce((d->>'aceita_mensagens')::boolean, false), d->>'aceite_texto');
  return new;
end $$;
revoke execute on function public.criar_perfil(), public.perfil_datas() from public, anon, authenticated;
drop trigger if exists criar_perfil on auth.users;
create trigger criar_perfil after insert on auth.users for each row execute function public.criar_perfil();

-- 6. Salvar um mapa sem sobrescrever o que foi feito em outro aparelho -------
-- Devolve a nova revisão, ou -1 se o mapa mudou em outro lugar.
drop function if exists public.salvar_mapa(text, text, jsonb, bigint); -- versão antiga, sem p_dono
create or replace function public.salvar_mapa(p_id text, p_nome text, p_dados jsonb, p_rev bigint, p_dono uuid default null) returns bigint language plpgsql security invoker set search_path = '' as $$
declare a public.mapas; r bigint;
begin
  -- p_dono: conta que o site acha que está aberta. Se outra pessoa entrou em outra aba, recusa.
  if p_dono is not null and p_dono is distinct from auth.uid() then
    raise exception 'Este mapa é de outra conta' using errcode = '42501';
  end if;
  select * into a from public.mapas where user_id = auth.uid() and id = p_id for update;
  if not found then
    if (select count(*) from public.mapas where user_id = auth.uid()) >= 200 then
      raise exception 'Limite de 200 mapas por conta. Exclua algum para continuar.' using errcode = 'P0001';
    end if;
    insert into public.mapas (id, nome, dados) values (p_id, p_nome, p_dados) on conflict do nothing returning rev into r;
    return coalesce(r, -1);
  end if;
  if a.dados = p_dados and a.nome = p_nome then return a.rev; end if;
  if a.rev <> p_rev then return -1; end if;
  update public.mapas set nome = p_nome, dados = p_dados, rev = a.rev + 1, atualizado_em = now() where user_id = auth.uid() and id = p_id returning rev into r;
  return r;
end $$;
revoke execute on function public.salvar_mapa(text, text, jsonb, bigint, uuid) from public, anon;
grant execute on function public.salvar_mapa(text, text, jsonb, bigint, uuid) to authenticated;

-- 7. Excluir a própria conta (apaga perfil e mapas juntos) -------------------
create or replace function public.excluir_conta() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function public.excluir_conta() from public, anon;
grant execute on function public.excluir_conta() to authenticated;

-- 8. Lista de leads para a equipe -------------------------------------------
-- Só entram e-mails confirmados. Fica em um esquema fora da API: só quem entra no painel do Supabase consegue ler.
create schema if not exists interno;
revoke all on schema interno from public, anon, authenticated;
create or replace view interno.leads as
select p.nome, p.email, p.whatsapp, p.cidade, p.uf, date_part('year', age(p.nascimento))::int as idade, p.nascimento,
  array_to_string(p.mercados, ', ') as mercados, p.mercado_outro, p.profissao, p.profissao_outra, p.origem, p.origem_outra,
  p.aceita_mensagens, p.aceite_em, (u.email_confirmed_at is not null) as email_confirmado,
  (select count(*) from public.mapas m where m.user_id = p.id) as mapas,
  (select max(m.atualizado_em) from public.mapas m where m.user_id = p.id) as ultimo_mapa_em,
  u.last_sign_in_at as ultimo_acesso, p.criado_em as cadastro_em
from public.perfis p join auth.users u on u.id = p.id where u.email_confirmed_at is not null order by p.criado_em desc;
