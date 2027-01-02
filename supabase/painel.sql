-- Painel administrativo. Rode depois de banco.sql. Pode ser rodado de novo sem apagar dados.
-- Toda função admin_ confere no banco: a conta está em interno.admins E entrou com o código do celular (aal2).

-- 1. Quem administra e o que foi feito ---------------------------------------
create table if not exists interno.admins (user_id uuid primary key references auth.users (id) on delete cascade, desde timestamptz not null default now());
create table if not exists interno.registro (
  id bigint generated always as identity primary key, em timestamptz not null default now(),
  admin_id uuid, acao text not null, alvo_id uuid, detalhe text); -- guarda só o código da conta, nunca dados pessoais
alter table interno.admins enable row level security;
alter table interno.registro enable row level security;

create or replace function interno.exige_admin() returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from interno.admins a join auth.users u on u.id = a.user_id where a.user_id = auth.uid() and (u.banned_until is null or u.banned_until < now())) then
    raise exception 'Acesso restrito' using errcode = '42501'; end if;
  if coalesce(auth.jwt() ->> 'aal', '') <> 'aal2' then raise exception 'Falta o código do celular' using errcode = '42501'; end if;
end $$;
create or replace function interno.anota(p_acao text, p_alvo uuid default null, p_detalhe text default null) returns void language sql security definer set search_path = '' as $$
  insert into interno.registro (admin_id, acao, alvo_id, detalhe) values (auth.uid(), p_acao, p_alvo, p_detalhe);
$$;
-- Administradores não podem ser bloqueados, excluídos nem ter o e-mail trocado: antes, tire da equipe.
create or replace function interno.alvo_comum(p_id uuid) returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from auth.users where id = p_id) then raise exception 'Conta não encontrada' using errcode = 'P0001'; end if;
  if exists (select 1 from interno.admins where user_id = p_id) then raise exception 'Esta conta é da equipe do painel. Tire da equipe antes.' using errcode = 'P0001'; end if;
end $$;

-- 2. Conta bloqueada perde o acesso na hora, mesmo com o site aberto ---------
create or replace function interno.ativo() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users where id = auth.uid() and (banned_until is null or banned_until < now()));
$$;
revoke execute on all functions in schema interno from public, anon, authenticated;
grant execute on function interno.ativo() to authenticated;
drop policy if exists "ver o próprio perfil" on public.perfis;
create policy "ver o próprio perfil" on public.perfis for select to authenticated using ((select auth.uid()) = id and (select interno.ativo()));
drop policy if exists "editar o próprio perfil" on public.perfis;
create policy "editar o próprio perfil" on public.perfis for update to authenticated using ((select auth.uid()) = id and (select interno.ativo())) with check ((select auth.uid()) = id);
drop policy if exists "usar os próprios mapas" on public.mapas;
create policy "usar os próprios mapas" on public.mapas for all to authenticated using ((select auth.uid()) = user_id and (select interno.ativo())) with check ((select auth.uid()) = user_id and (select interno.ativo()));

-- O e-mail do cadastro acompanha o e-mail de entrada
create or replace function public.copia_email() returns trigger language plpgsql security definer set search_path = '' as $$
begin update public.perfis set email = new.email where id = new.id and email is distinct from new.email; return new; end $$;
drop trigger if exists copia_email on auth.users;
create trigger copia_email after update of email on auth.users for each row execute function public.copia_email();

-- 3. Textos e opções do site (todos leem, só o painel grava) -----------------
create table if not exists public.conteudo (chave text primary key, valor text not null check (char_length(valor) <= 20000), atualizado_em timestamptz not null default now());
alter table public.conteudo enable row level security;
drop policy if exists "todos leem" on public.conteudo;
create policy "todos leem" on public.conteudo for select to anon, authenticated using (true);
revoke all on public.conteudo from anon, authenticated;
grant select on public.conteudo to anon, authenticated;

create or replace function public.cadastro_aberto() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.conteudo where chave = 'cadastro' and valor = 'fechado') then raise exception 'Cadastro fechado' using errcode = 'P0001'; end if;
  return new;
end $$;
drop trigger if exists cadastro_aberto on auth.users;
create trigger cadastro_aberto before insert on auth.users for each row execute function public.cadastro_aberto();

-- 4. Ações do painel ----------------------------------------------------------
create or replace function public.admin_eu() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from interno.admins where user_id = auth.uid());
$$;

create or replace function public.admin_resumo() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform interno.exige_admin();
  return (select jsonb_build_object('contas', count(*), 'novas7', count(*) filter (where p.criado_em > now() - interval '7 days'), 'novas30', count(*) filter (where p.criado_em > now() - interval '30 days'),
      'ativas30', count(*) filter (where u.last_sign_in_at > now() - interval '30 days'), 'aceitam', count(*) filter (where p.aceita_mensagens), 'sem_confirmar', count(*) filter (where u.email_confirmed_at is null),
      'bloqueadas', count(*) filter (where u.banned_until > now()), 'mapas', (select count(*) from public.mapas)) from public.perfis p join auth.users u on u.id = p.id)
    || jsonb_build_object(
      'origem', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc, k), '[]') from (select origem k, count(*) n from public.perfis group by 1 order by 2 desc limit 8) q),
      'mercado', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc, k), '[]') from (select m k, count(*) n from public.perfis, unnest(mercados) m group by 1 order by 2 desc limit 8) q),
      'profissao', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc, k), '[]') from (select profissao k, count(*) n from public.perfis group by 1 order by 2 desc limit 8) q),
      'uf', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc, k), '[]') from (select uf k, count(*) n from public.perfis group by 1 order by 2 desc limit 8) q));
end $$;

create or replace function public.admin_contas(p_busca text default '', p_filtro text default '', p_limite int default 50, p_pular int default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b text := '%' || replace(replace(replace(trim(coalesce(p_busca, '')), '\', '\\'), '%', '\%'), '_', '\_') || '%'; d text := regexp_replace(coalesce(p_busca, ''), '\D', '', 'g'); r jsonb;
begin
  perform interno.exige_admin();
  with f as (
    select p.*, u.email_confirmed_at is not null as confirmado, coalesce(u.banned_until > now(), false) as bloqueado, u.last_sign_in_at as ultimo_acesso,
      (select count(*) from public.mapas m where m.user_id = p.id) as mapas, exists (select 1 from interno.admins a where a.user_id = p.id) as equipe
    from public.perfis p join auth.users u on u.id = p.id
    where (p.nome ilike b or p.email ilike b or p.cidade ilike b or (char_length(d) >= 4 and p.whatsapp like '%' || d || '%'))
      and case p_filtro when 'aceitam' then p.aceita_mensagens when 'sem_confirmar' then u.email_confirmed_at is null when 'bloqueadas' then coalesce(u.banned_until > now(), false)
        when 'sem_mapas' then not exists (select 1 from public.mapas m where m.user_id = p.id) when 'equipe' then exists (select 1 from interno.admins a where a.user_id = p.id) else true end)
  select jsonb_build_object('total', (select count(*) from f), 'itens', coalesce((select jsonb_agg(to_jsonb(q)) from (select * from f order by criado_em desc, id limit least(p_limite, 5000) offset p_pular) q), '[]')) into r;
  if p_limite > 100 then perform interno.anota('baixou a lista de cadastros', null, (r ->> 'total') || ' contas'); end if;
  return r;
end $$;

create or replace function public.admin_conta(p_id uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform interno.exige_admin();
  return (select to_jsonb(p) || jsonb_build_object('confirmado', u.email_confirmed_at is not null, 'bloqueado', coalesce(u.banned_until > now(), false), 'ultimo_acesso', u.last_sign_in_at,
      'equipe', exists (select 1 from interno.admins a where a.user_id = p.id), 'aparelhos', (select count(*) from auth.sessions s where s.user_id = p.id),
      'mapas', (select coalesce(jsonb_agg(jsonb_build_object('nome', m.nome, 'em', m.atualizado_em) order by m.atualizado_em desc), '[]') from public.mapas m where m.user_id = p.id),
      'registro', (select coalesce(jsonb_agg(jsonb_build_object('em', r.em, 'acao', r.acao, 'detalhe', r.detalhe) order by r.id desc), '[]') from interno.registro r where r.alvo_id = p.id))
    from public.perfis p join auth.users u on u.id = p.id where p.id = p_id);
end $$;

create or replace function public.admin_editar(p_id uuid, p_dados jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform interno.exige_admin();
  update public.perfis set nome = coalesce(p_dados ->> 'nome', nome), nascimento = coalesce((p_dados ->> 'nascimento')::date, nascimento), cidade = coalesce(p_dados ->> 'cidade', cidade), uf = coalesce(p_dados ->> 'uf', uf),
    whatsapp = coalesce(p_dados ->> 'whatsapp', whatsapp), profissao = coalesce(p_dados ->> 'profissao', profissao),
    aceita_mensagens = aceita_mensagens and coalesce((p_dados ->> 'aceita_mensagens')::boolean, true) -- o painel só retira a autorização: dar é da própria pessoa
  where id = p_id;
  if not found then raise exception 'Conta não encontrada' using errcode = 'P0001'; end if;
  perform interno.anota('editou o cadastro', p_id);
end $$;

create or replace function public.admin_bloquear(p_id uuid, p_bloquear boolean, p_motivo text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform interno.exige_admin(); perform interno.alvo_comum(p_id);
  update auth.users set banned_until = case when p_bloquear then now() + interval '100 years' end, updated_at = now() where id = p_id;
  if p_bloquear then delete from auth.sessions where user_id = p_id; end if;
  perform interno.anota(case when p_bloquear then 'bloqueou a conta' else 'desbloqueou a conta' end, p_id, left(p_motivo, 300));
end $$;

create or replace function public.admin_desconectar(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform interno.exige_admin(); perform interno.alvo_comum(p_id);
  delete from auth.sessions where user_id = p_id;
  perform interno.anota('desconectou os aparelhos', p_id);
end $$;

-- Troca o e-mail de entrada. A conta só reabre depois que o e-mail novo for confirmado com um código.
create or replace function public.admin_email(p_id uuid, p_email text) returns void language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email));
begin
  perform interno.exige_admin(); perform interno.alvo_comum(p_id);
  if e !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then raise exception 'Confira o e-mail' using errcode = 'P0001'; end if;
  if exists (select 1 from auth.users where lower(email) = e) then raise exception 'Este e-mail já está em uma conta' using errcode = 'P0001'; end if;
  update auth.users set email = e, email_confirmed_at = null, confirmation_token = '', recovery_token = '', email_change = '', email_change_token_new = '', email_change_token_current = '', email_change_confirm_status = 0, updated_at = now() where id = p_id;
  update auth.identities set identity_data = identity_data || jsonb_build_object('email', e, 'email_verified', false), updated_at = now() where user_id = p_id and provider = 'email';
  delete from auth.one_time_tokens where user_id = p_id;
  delete from auth.sessions where user_id = p_id;
  perform interno.anota('trocou o e-mail', p_id);
end $$;

create or replace function public.admin_excluir(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform interno.exige_admin(); perform interno.alvo_comum(p_id);
  delete from auth.users where id = p_id;
  perform interno.anota('excluiu a conta', p_id);
end $$;

-- Chamada logo antes de o painel pedir o código de senha; devolve o e-mail da conta
create or replace function public.admin_codigo(p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
declare e text;
begin
  perform interno.exige_admin();
  select email into e from auth.users where id = p_id and (banned_until is null or banned_until < now());
  if e is null then raise exception 'Desbloqueie a conta antes de enviar o código' using errcode = 'P0001'; end if;
  perform interno.anota('enviou código de senha', p_id);
  return e;
end $$;

create or replace function public.admin_texto(p_chave text, p_valor text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform interno.exige_admin();
  if p_chave not in ('cadastro', 'aviso', 'capa_titulo', 'capa_texto', 'contato', 'recursos_titulo', 'recursos_texto', 'modelos_titulo', 'modelos_texto', 'duvidas', 'rodape', 'privacidade', 'aceite', 'mercados', 'profissoes', 'origens') then
    raise exception 'Texto desconhecido' using errcode = 'P0001'; end if;
  if p_valor is null then delete from public.conteudo where chave = p_chave;
  else insert into public.conteudo (chave, valor) values (p_chave, p_valor) on conflict (chave) do update set valor = excluded.valor, atualizado_em = now(); end if;
  perform interno.anota('mudou o site', null, p_chave);
end $$;

create or replace function public.admin_equipe(p_email text default null, p_tirar uuid default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare n uuid;
begin
  perform interno.exige_admin();
  if p_email is not null then
    select id into n from auth.users where lower(email) = lower(trim(p_email)) and email_confirmed_at is not null and (banned_until is null or banned_until < now());
    if n is null then raise exception 'Não há conta confirmada com este e-mail. A pessoa precisa se cadastrar no site antes.' using errcode = 'P0001'; end if;
    insert into interno.admins (user_id) values (n) on conflict do nothing; perform interno.anota('pôs na equipe', n);
  end if;
  if p_tirar is not null then
    if p_tirar = auth.uid() then raise exception 'Você não pode tirar a si mesmo da equipe' using errcode = 'P0001'; end if;
    delete from interno.admins where user_id = p_tirar; perform interno.anota('tirou da equipe', p_tirar);
  end if;
  return (select jsonb_agg(jsonb_build_object('id', a.user_id, 'email', u.email, 'nome', p.nome, 'desde', a.desde, 'celular', exists (select 1 from auth.mfa_factors f where f.user_id = a.user_id and f.status = 'verified'), 'eu', a.user_id = auth.uid()) order by a.desde)
    from interno.admins a join auth.users u on u.id = a.user_id left join public.perfis p on p.id = a.user_id);
end $$;

create or replace function public.admin_registro() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform interno.exige_admin();
  return (select coalesce(jsonb_agg(to_jsonb(q)), '[]') from (select r.em, coalesce(a.email, 'conta excluída') as quem, r.acao, r.detalhe, r.alvo_id, case when r.alvo_id is not null then coalesce(t.email, 'conta excluída') end as alvo
    from interno.registro r left join auth.users a on a.id = r.admin_id left join auth.users t on t.id = r.alvo_id order by r.id desc limit 200) q);
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure as s, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'admin\_%' or p.proname in ('copia_email', 'cadastro_aberto')) loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.s);
    if f.proname like 'admin\_%' then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop;
end $$;

-- Para pôr a primeira pessoa no painel (ela precisa ter conta no site):
--   insert into interno.admins (user_id) select id from auth.users where email = 'pessoa@exemplo.com';
-- Se alguém da equipe perder o celular, apague o código antigo e a pessoa cadastra outro ao entrar:
--   delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'pessoa@exemplo.com');
