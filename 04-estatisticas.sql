-- =====================================================================
-- LA BELA MORENA - PASSO 3: estatísticas do painel (aba "Estatísticas")
--
-- COMO USAR: rode DEPOIS do 01, 02 e 03.
-- No Supabase: "SQL Editor" > "New query", cole este arquivo INTEIRO
-- e clique em RUN. Pode rodar de novo sem problema.
--
-- O que ele cria:
--   * eventos_produto  : guarda só "qual peça" + "favoritou ou pôs no carrinho"
--                        + "quando". Nenhum dado pessoal.
--   * registrar_evento : o site chama quando alguém favorita/põe no carrinho
--   * estat_resumo, estat_serie, estat_ranking: números do painel (só admin)
--
-- Regra de "venda": pedido com status PAGO ou ENTREGUE, contado no dia em
-- que o pedido foi feito. Datas e horas no fuso de Pernambuco (Recife).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) EVENTOS DE FAVORITO E CARRINHO
-- ---------------------------------------------------------------------
create table if not exists public.eventos_produto (
    id         bigint generated always as identity primary key,
    produto_id text not null references public.produtos (id) on delete cascade,
    tipo       text not null check (tipo in ('favorito', 'carrinho')),
    criado_em  timestamptz not null default now()
);

create index if not exists eventos_produto_data_idx on public.eventos_produto (tipo, criado_em desc);
create index if not exists eventos_produto_peca_idx on public.eventos_produto (produto_id, tipo, criado_em desc);

alter table public.eventos_produto enable row level security;
-- sem nenhuma regra de acesso: o site não lê nem grava direto nesta tabela
revoke all on public.eventos_produto from anon, authenticated;


-- ---------------------------------------------------------------------
-- 2) O SITE AVISA QUE UMA PEÇA FOI FAVORITADA / COLOCADA NO CARRINHO
--    Qualquer visitante pode chamar (não precisa de login), mas só dá
--    para registrar peças que existem e só os dois tipos abaixo.
--    Proteção contra exagero: no máximo 40 avisos por peça e por tipo
--    a cada minuto (o resto é ignorado em silêncio).
-- ---------------------------------------------------------------------
create or replace function public.registrar_evento(p_produto text, p_tipo text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if p_tipo is null or p_tipo not in ('favorito', 'carrinho') then
        return;
    end if;
    if p_produto is null or length(p_produto) > 100 then
        return;
    end if;
    if not exists (select 1 from public.produtos where id = p_produto) then
        return;
    end if;
    if (select count(*) from public.eventos_produto
         where produto_id = p_produto and tipo = p_tipo
           and criado_em > now() - interval '1 minute') >= 40 then
        return;
    end if;

    insert into public.eventos_produto (produto_id, tipo) values (p_produto, p_tipo);
end;
$$;

revoke all on function public.registrar_evento(text, text) from public;
grant execute on function public.registrar_evento(text, text) to anon, authenticated;


-- ---------------------------------------------------------------------
-- 3) RESUMO DO PERÍODO (só admin)
--    p_de e p_ate são datas (inclusive), no fuso de Recife.
-- ---------------------------------------------------------------------
create or replace function public.estat_resumo(p_de date, p_ate date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
    v_ini timestamptz;
    v_fim timestamptz;
    v_res jsonb;
begin
    if not public.eh_admin() then
        raise exception 'ACESSO|Você não tem permissão para isso.';
    end if;
    if p_de is null or p_ate is null or p_ate < p_de or p_ate - p_de > 3660 then
        raise exception 'PERIODO|Período inválido.';
    end if;

    v_ini := p_de::timestamp at time zone 'America/Recife';
    v_fim := (p_ate + 1)::timestamp at time zone 'America/Recife';

    with p as (
        select * from public.pedidos where criado_em >= v_ini and criado_em < v_fim
    ),
    v as (
        select * from p where status in ('pago', 'entregue')
    )
    select jsonb_build_object(
        'faturamento',  coalesce((select sum(total) from v), 0),
        'pedidos',      (select count(*) from v),
        'ticket_medio', coalesce((select round(avg(total), 2) from v), 0),
        'pecas',        coalesce((select sum(i.quantidade) from public.pedido_itens i join v on v.id = i.pedido_id), 0),
        'cancelados',   (select count(*) from p where status = 'cancelado'),
        'em_aberto',    jsonb_build_object(
                            'pedidos', (select count(*) from p where status in ('novo', 'aguardando_pagamento')),
                            'valor',   coalesce((select sum(total) from p where status in ('novo', 'aguardando_pagamento')), 0)),
        'por_tipo',     jsonb_build_object(
            'entrega',  jsonb_build_object('pedidos', (select count(*) from v where tipo_entrega = 'entrega'),
                                           'valor',   coalesce((select sum(total) from v where tipo_entrega = 'entrega'), 0)),
            'retirada', jsonb_build_object('pedidos', (select count(*) from v where tipo_entrega = 'retirada'),
                                           'valor',   coalesce((select sum(total) from v where tipo_entrega = 'retirada'), 0))),
        'por_pagamento', jsonb_build_object(
            'pix',      jsonb_build_object('pedidos', (select count(*) from v where forma_pagamento = 'pix'),
                                           'valor',   coalesce((select sum(total) from v where forma_pagamento = 'pix'), 0)),
            'cartao',   jsonb_build_object('pedidos', (select count(*) from v where forma_pagamento = 'cartao'),
                                           'valor',   coalesce((select sum(total) from v where forma_pagamento = 'cartao'), 0)),
            'dinheiro', jsonb_build_object('pedidos', (select count(*) from v where forma_pagamento = 'dinheiro'),
                                           'valor',   coalesce((select sum(total) from v where forma_pagamento = 'dinheiro'), 0))),
        -- segunda (1) a domingo (7)
        'dia_semana',   (select jsonb_agg(jsonb_build_object('pedidos', coalesce(x.qtd, 0), 'valor', coalesce(x.soma, 0)) order by d.n)
                           from generate_series(1, 7) as d(n)
                           left join (select extract(isodow from criado_em at time zone 'America/Recife')::int as dia,
                                             count(*) as qtd, sum(total) as soma
                                        from v group by 1) x on x.dia = d.n),
        -- 0h a 23h
        'hora',         (select jsonb_agg(jsonb_build_object('pedidos', coalesce(x.qtd, 0), 'valor', coalesce(x.soma, 0)) order by d.n)
                           from generate_series(0, 23) as d(n)
                           left join (select extract(hour from criado_em at time zone 'America/Recife')::int as hora,
                                             count(*) as qtd, sum(total) as soma
                                        from v group by 1) x on x.hora = d.n),
        'eventos_desde', (select min(criado_em) from public.eventos_produto)
    ) into v_res;

    return v_res;
end;
$$;

revoke all on function public.estat_resumo(date, date) from public, anon;
grant execute on function public.estat_resumo(date, date) to authenticated;


-- ---------------------------------------------------------------------
-- 4) VENDAS POR DIA / SEMANA / MÊS (só admin)
--    p_agrupar: 'day', 'week' (semana começa na segunda) ou 'month'.
--    Devolve também os períodos sem venda (com zero), para o gráfico.
-- ---------------------------------------------------------------------
create or replace function public.estat_serie(p_de date, p_ate date, p_agrupar text)
returns table (periodo_inicio date, qtd_pedidos integer, soma_valor numeric)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
    v_ini timestamptz;
    v_fim timestamptz;
    v_passo integer;
begin
    if not public.eh_admin() then
        raise exception 'ACESSO|Você não tem permissão para isso.';
    end if;
    if p_agrupar is null or p_agrupar not in ('day', 'week', 'month') then
        raise exception 'PERIODO|Agrupamento inválido.';
    end if;
    if p_de is null or p_ate is null or p_ate < p_de or p_ate - p_de > 3660 then
        raise exception 'PERIODO|Período inválido.';
    end if;

    v_passo := case p_agrupar when 'day' then 1 when 'week' then 7 else 28 end;
    if (p_ate - p_de) / v_passo > 800 then
        raise exception 'PERIODO|Período grande demais para esse agrupamento. Escolha semana ou mês.';
    end if;

    v_ini := p_de::timestamp at time zone 'America/Recife';
    v_fim := (p_ate + 1)::timestamp at time zone 'America/Recife';

    return query
    select g::date,
           coalesce(x.n, 0)::integer,
           coalesce(x.s, 0)::numeric
      from generate_series(date_trunc(p_agrupar, p_de::timestamp), p_ate::timestamp, ('1 ' || p_agrupar)::interval) as g
      left join (
            select date_trunc(p_agrupar, p.criado_em at time zone 'America/Recife')::date as d,
                   count(*) as n,
                   sum(p.total) as s
              from public.pedidos p
             where p.status in ('pago', 'entregue')
               and p.criado_em >= v_ini and p.criado_em < v_fim
             group by 1
      ) x on x.d = g::date
     order by 1;
end;
$$;

revoke all on function public.estat_serie(date, date, text) from public, anon;
grant execute on function public.estat_serie(date, date, text) to authenticated;


-- ---------------------------------------------------------------------
-- 5) RANKING DE PEÇAS (só admin)
--    comprados  = peças vendidas (pedidos pagos ou entregues) e o valor
--    favoritos  = vezes que foi favoritada
--    carrinho   = vezes que foi colocada no carrinho
-- ---------------------------------------------------------------------
create or replace function public.estat_ranking(p_de date, p_ate date)
returns table (r_produto_id text, r_nome text, r_comprados integer, r_valor numeric, r_favoritos integer, r_carrinho integer)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
    v_ini timestamptz;
    v_fim timestamptz;
begin
    if not public.eh_admin() then
        raise exception 'ACESSO|Você não tem permissão para isso.';
    end if;
    if p_de is null or p_ate is null or p_ate < p_de or p_ate - p_de > 3660 then
        raise exception 'PERIODO|Período inválido.';
    end if;

    v_ini := p_de::timestamp at time zone 'America/Recife';
    v_fim := (p_ate + 1)::timestamp at time zone 'America/Recife';

    return query
    with c as (
        select i.produto_id as pid, sum(i.quantidade)::integer as q, sum(i.subtotal) as v
          from public.pedido_itens i
          join public.pedidos p on p.id = i.pedido_id
         where p.status in ('pago', 'entregue')
           and p.criado_em >= v_ini and p.criado_em < v_fim
           and i.produto_id is not null
         group by 1
    ),
    e as (
        select ev.produto_id as pid,
               (count(*) filter (where ev.tipo = 'favorito'))::integer as f,
               (count(*) filter (where ev.tipo = 'carrinho'))::integer as k
          from public.eventos_produto ev
         where ev.criado_em >= v_ini and ev.criado_em < v_fim
         group by 1
    )
    select pr.id, pr.nome,
           coalesce(c.q, 0), coalesce(c.v, 0)::numeric,
           coalesce(e.f, 0), coalesce(e.k, 0)
      from public.produtos pr
      left join c on c.pid = pr.id
      left join e on e.pid = pr.id
     where c.pid is not null or e.pid is not null
     order by 3 desc, 6 desc, 5 desc, 2;
end;
$$;

revoke all on function public.estat_ranking(date, date) from public, anon;
grant execute on function public.estat_ranking(date, date) to authenticated;
