-- =====================================================================
-- LA BELA MORENA - PASSO 2: painel da dona (admin.html)
--
-- COMO USAR: rode DEPOIS do 01-estrutura.sql e do 02-produtos.sql.
-- No Supabase: "SQL Editor" > "New query", cole este arquivo INTEIRO
-- e clique em RUN. Pode rodar de novo sem problema.
--
-- Depois, rode também o 03b-dar-acesso-admin.sql (para liberar o painel
-- para o e-mail da dona).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) QUEM É ADMIN
--    Fica numa tabela à parte, que o site NÃO consegue alterar. Assim
--    ninguém vira admin mexendo no próprio perfil.
-- ---------------------------------------------------------------------
create table if not exists public.admins (
    user_id   uuid primary key references auth.users (id) on delete cascade,
    criado_em timestamptz not null default now()
);

alter table public.admins enable row level security;
-- (sem nenhuma regra de acesso: pelo site, ninguém lê nem grava aqui)

create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.eh_admin() from public, anon;
grant execute on function public.eh_admin() to authenticated;


-- ---------------------------------------------------------------------
-- 2) O QUE O ADMIN PODE VER E MUDAR
--    (as regras abaixo SOMAM às da cliente: a cliente continua só vendo
--    os próprios pedidos)
-- ---------------------------------------------------------------------

-- pedidos e itens: o admin vê todos (mas só muda o status pela função lá embaixo)
drop policy if exists "pedidos: admin ve todos" on public.pedidos;
create policy "pedidos: admin ve todos" on public.pedidos
    for select to authenticated using (public.eh_admin());

drop policy if exists "itens: admin ve todos" on public.pedido_itens;
create policy "itens: admin ve todos" on public.pedido_itens
    for select to authenticated using (public.eh_admin());

-- peças: o admin vê também as ocultas e pode ocultar/mostrar (só a coluna "ativo")
drop policy if exists "produtos: admin ve todos" on public.produtos;
create policy "produtos: admin ve todos" on public.produtos
    for select to authenticated using (public.eh_admin());

drop policy if exists "produtos: admin oculta e mostra" on public.produtos;
create policy "produtos: admin oculta e mostra" on public.produtos
    for update to authenticated using (public.eh_admin()) with check (public.eh_admin());

-- estoque: o admin cria, altera e apaga linhas
drop policy if exists "estoque: admin cria" on public.estoque;
create policy "estoque: admin cria" on public.estoque
    for insert to authenticated with check (public.eh_admin());

drop policy if exists "estoque: admin altera" on public.estoque;
create policy "estoque: admin altera" on public.estoque
    for update to authenticated using (public.eh_admin()) with check (public.eh_admin());

drop policy if exists "estoque: admin apaga" on public.estoque;
create policy "estoque: admin apaga" on public.estoque
    for delete to authenticated using (public.eh_admin());

-- configurações (taxa de entrega, ligar/desligar entrega e retirada)
drop policy if exists "configuracoes: admin cria" on public.configuracoes;
create policy "configuracoes: admin cria" on public.configuracoes
    for insert to authenticated with check (public.eh_admin());

drop policy if exists "configuracoes: admin altera" on public.configuracoes;
create policy "configuracoes: admin altera" on public.configuracoes
    for update to authenticated using (public.eh_admin()) with check (public.eh_admin());

-- Permissões das tabelas (as regras de linha acima continuam valendo:
-- quem não é admin continua sem conseguir gravar nada)
grant update (ativo) on public.produtos to authenticated;
grant insert, update, delete on public.estoque to authenticated;
grant insert, update on public.configuracoes to authenticated;


-- ---------------------------------------------------------------------
-- 3) CONFIGURAÇÕES: só aceita valores que fazem sentido
--    (taxa = número de 0 a 1000; entrega/retirada = true ou false).
--    Isso evita que um valor errado trave os pedidos.
-- ---------------------------------------------------------------------
alter table public.configuracoes drop constraint if exists configuracao_valida;
alter table public.configuracoes add constraint configuracao_valida check (
    case chave
        when 'entrega_taxa' then
            case when jsonb_typeof(valor) = 'number'
                 then (valor #>> '{}')::numeric between 0 and 1000
                 else false end
        when 'entrega_ativa'  then jsonb_typeof(valor) = 'boolean'
        when 'retirada_ativa' then jsonb_typeof(valor) = 'boolean'
        else true
    end
);


-- ---------------------------------------------------------------------
-- 4) MUDAR O STATUS DE UM PEDIDO (só admin)
--    Cancelar devolve as peças ao estoque. Pedido cancelado não reabre.
-- ---------------------------------------------------------------------
create or replace function public.mudar_status_pedido(p_id bigint, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_ped  public.pedidos%rowtype;
    v_item public.pedido_itens%rowtype;
    v_est  public.estoque%rowtype;
begin
    if not public.eh_admin() then
        raise exception 'ACESSO|Você não tem permissão para isso.';
    end if;

    if p_status is null or p_status not in ('novo', 'aguardando_pagamento', 'pago', 'entregue', 'cancelado') then
        raise exception 'STATUS|Status inválido.';
    end if;

    select * into v_ped from public.pedidos where id = p_id for update;
    if not found then
        raise exception 'PEDIDO|Pedido não encontrado.';
    end if;

    if v_ped.status = p_status then
        return to_jsonb(v_ped);
    end if;

    if v_ped.status = 'cancelado' then
        raise exception 'STATUS|Pedido cancelado não pode ser reaberto.';
    end if;

    if p_status = 'cancelado' then
        for v_item in select * from public.pedido_itens where pedido_id = p_id
        loop
            if v_item.produto_id is null then
                continue;
            end if;

            -- mesma regra do pedido: devolve na linha mais específica que existir
            select * into v_est from public.estoque
             where produto_id = v_item.produto_id
               and cor in (v_item.cor, '') and tamanho in (v_item.tamanho, '')
             order by (cor = '')::int + (tamanho = '')::int
             limit 1
             for update;

            if found then
                update public.estoque
                   set quantidade = quantidade + v_item.quantidade
                 where produto_id = v_est.produto_id and cor = v_est.cor and tamanho = v_est.tamanho;
            end if;
        end loop;
    end if;

    update public.pedidos
       set status = p_status, atualizado_em = now()
     where id = p_id
     returning * into v_ped;

    return to_jsonb(v_ped);
end;
$$;

revoke all on function public.mudar_status_pedido(bigint, text) from public, anon;
grant execute on function public.mudar_status_pedido(bigint, text) to authenticated;


-- ---------------------------------------------------------------------
-- 5) LISTA DE PEÇAS OCULTAS (o site público usa para esconder da loja)
--    Devolve só o código e o nome, nada mais.
-- ---------------------------------------------------------------------
create or replace function public.pecas_ocultas()
returns table (id text, nome text)
language sql
stable
security definer
set search_path = public
as $$
    select p.id, p.nome from public.produtos p where not p.ativo;
$$;

revoke all on function public.pecas_ocultas() from public;
grant execute on function public.pecas_ocultas() to anon, authenticated;


-- ---------------------------------------------------------------------
-- 6) PEDIDOS AO VIVO: avisa o painel assim que um pedido entra
--    (só o admin recebe, por causa das regras de acesso)
-- ---------------------------------------------------------------------
do $$
begin
    if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
       and not exists (
           select 1 from pg_publication_tables
            where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pedidos'
       ) then
        alter publication supabase_realtime add table public.pedidos;
    end if;
end
$$;
