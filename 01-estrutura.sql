-- =====================================================================
-- LA BELA MORENA - PASSO 1: contas, pedidos e estoque
--
-- COMO USAR: no Supabase, abra "SQL Editor" > "New query", cole este
-- arquivo INTEIRO e clique em RUN. Pode rodar de novo sem problema.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) PERFIS: nome, telefone e endereço de cada cliente
-- ---------------------------------------------------------------------
create table if not exists public.perfis (
    id               uuid primary key references auth.users (id) on delete cascade,
    nome             text not null default '',
    telefone         text not null default '',
    estado           text not null default '',
    cidade           text not null default '',
    bairro           text not null default '',
    rua              text not null default '',
    numero_casa      text not null default '',
    ponto_referencia text not null default '',
    criado_em        timestamptz not null default now(),
    atualizado_em    timestamptz not null default now()
);

alter table public.perfis enable row level security;

drop policy if exists "perfil: ver o proprio" on public.perfis;
create policy "perfil: ver o proprio" on public.perfis
    for select to authenticated using (id = auth.uid());

drop policy if exists "perfil: criar o proprio" on public.perfis;
create policy "perfil: criar o proprio" on public.perfis
    for insert to authenticated with check (id = auth.uid());

drop policy if exists "perfil: atualizar o proprio" on public.perfis;
create policy "perfil: atualizar o proprio" on public.perfis
    for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Quando alguém cria a conta, o perfil é criado sozinho com os dados do cadastro
create or replace function public.criar_perfil_novo_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.perfis (id, nome, telefone, estado, cidade, bairro, rua, numero_casa, ponto_referencia)
    values (
        new.id,
        left(coalesce(new.raw_user_meta_data ->> 'nome', ''), 120),
        left(coalesce(new.raw_user_meta_data ->> 'telefone', ''), 20),
        left(coalesce(new.raw_user_meta_data ->> 'estado', ''), 2),
        left(coalesce(new.raw_user_meta_data ->> 'cidade', ''), 120),
        left(coalesce(new.raw_user_meta_data ->> 'bairro', ''), 120),
        left(coalesce(new.raw_user_meta_data ->> 'rua', ''), 160),
        left(coalesce(new.raw_user_meta_data ->> 'numero_casa', ''), 20),
        left(coalesce(new.raw_user_meta_data ->> 'ponto_referencia', ''), 160)
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
    after insert on auth.users
    for each row execute function public.criar_perfil_novo_usuario();


-- ---------------------------------------------------------------------
-- 2) DADOS DO CLIENTE: carrinho e favoritos (para acompanhar a conta)
-- ---------------------------------------------------------------------
create table if not exists public.dados_cliente (
    user_id       uuid primary key references auth.users (id) on delete cascade,
    carrinho      jsonb not null default '[]'::jsonb,
    favoritos     jsonb not null default '[]'::jsonb,
    atualizado_em timestamptz not null default now(),
    constraint carrinho_e_lista  check (jsonb_typeof(carrinho)  = 'array' and jsonb_array_length(carrinho)  <= 100),
    constraint favoritos_e_lista check (jsonb_typeof(favoritos) = 'array' and jsonb_array_length(favoritos) <= 300)
);

alter table public.dados_cliente enable row level security;

drop policy if exists "dados: ver os proprios" on public.dados_cliente;
create policy "dados: ver os proprios" on public.dados_cliente
    for select to authenticated using (user_id = auth.uid());

drop policy if exists "dados: criar os proprios" on public.dados_cliente;
create policy "dados: criar os proprios" on public.dados_cliente
    for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "dados: atualizar os proprios" on public.dados_cliente;
create policy "dados: atualizar os proprios" on public.dados_cliente
    for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());


-- ---------------------------------------------------------------------
-- 3) PRODUTOS: preço oficial de cada peça (o site confere aqui, não no navegador)
-- ---------------------------------------------------------------------
create table if not exists public.produtos (
    id        text primary key,
    nome      text not null unique,
    categoria text not null,
    preco     numeric(10, 2) not null check (preco >= 0),
    ativo     boolean not null default true,
    criado_em timestamptz not null default now()
);

alter table public.produtos enable row level security;

drop policy if exists "produtos: todos veem os ativos" on public.produtos;
create policy "produtos: todos veem os ativos" on public.produtos
    for select to anon, authenticated using (ativo);


-- ---------------------------------------------------------------------
-- 4) ESTOQUE (opcional por peça)
--    Sem linha aqui = estoque sem controle (a peça sempre pode ser pedida).
--    cor vazia  = vale para qualquer cor
--    tamanho vazio = vale para qualquer tamanho
-- ---------------------------------------------------------------------
create table if not exists public.estoque (
    produto_id text not null references public.produtos (id) on delete cascade on update cascade,
    cor        text not null default '',
    tamanho    text not null default '',
    quantidade integer not null check (quantidade >= 0),
    primary key (produto_id, cor, tamanho)
);

alter table public.estoque enable row level security;

drop policy if exists "estoque: todos veem" on public.estoque;
create policy "estoque: todos veem" on public.estoque
    for select to anon, authenticated using (true);


-- ---------------------------------------------------------------------
-- 5) CONFIGURAÇÕES DA LOJA
-- ---------------------------------------------------------------------
create table if not exists public.configuracoes (
    chave text primary key,
    valor jsonb not null
);

alter table public.configuracoes enable row level security;

drop policy if exists "configuracoes: todos veem" on public.configuracoes;
create policy "configuracoes: todos veem" on public.configuracoes
    for select to anon, authenticated using (true);

insert into public.configuracoes (chave, valor) values
    ('entrega_ativa',  'true'::jsonb),
    ('retirada_ativa', 'true'::jsonb),
    ('entrega_taxa',   '0'::jsonb)          -- taxa fixa de entrega em reais (0 = sem taxa)
on conflict (chave) do nothing;


-- ---------------------------------------------------------------------
-- 6) PEDIDOS
-- ---------------------------------------------------------------------
create table if not exists public.pedidos (
    id              bigint generated always as identity primary key,
    user_id         uuid references auth.users (id) on delete set null,
    cliente_nome    text not null,
    cliente_email   text not null default '',
    cliente_telefone text not null default '',
    tipo_entrega    text not null check (tipo_entrega in ('entrega', 'retirada')),
    endereco        jsonb,
    forma_pagamento text not null check (forma_pagamento in ('pix', 'cartao', 'dinheiro')),
    troco           text not null default '',
    subtotal        numeric(10, 2) not null,
    taxa_entrega    numeric(10, 2) not null default 0,
    total           numeric(10, 2) not null,
    status          text not null default 'novo'
                    check (status in ('novo', 'aguardando_pagamento', 'pago', 'entregue', 'cancelado')),
    criado_em       timestamptz not null default now(),
    atualizado_em   timestamptz not null default now()
);

create index if not exists pedidos_user_idx on public.pedidos (user_id, criado_em desc);
create index if not exists pedidos_criado_idx on public.pedidos (criado_em desc);

create table if not exists public.pedido_itens (
    id             bigint generated always as identity primary key,
    pedido_id      bigint not null references public.pedidos (id) on delete cascade,
    produto_id     text,
    nome           text not null,
    cor            text not null default '',
    tamanho        text not null default '',
    preco_unitario numeric(10, 2) not null,
    quantidade     integer not null check (quantidade > 0),
    subtotal       numeric(10, 2) not null
);

create index if not exists pedido_itens_pedido_idx on public.pedido_itens (pedido_id);

alter table public.pedidos enable row level security;
alter table public.pedido_itens enable row level security;

-- a cliente só vê os próprios pedidos; ninguém grava direto (só pela função criar_pedido)
drop policy if exists "pedidos: ver os proprios" on public.pedidos;
create policy "pedidos: ver os proprios" on public.pedidos
    for select to authenticated using (user_id = auth.uid());

drop policy if exists "itens: ver os proprios" on public.pedido_itens;
create policy "itens: ver os proprios" on public.pedido_itens
    for select to authenticated
    using (exists (select 1 from public.pedidos p where p.id = pedido_id and p.user_id = auth.uid()));


-- ---------------------------------------------------------------------
-- 7) CRIAR PEDIDO: confere preço e estoque no servidor e grava tudo junto
--    Se algo falhar, nada é gravado (nem o estoque é descontado).
-- ---------------------------------------------------------------------
create or replace function public.criar_pedido(
    p_itens           jsonb,
    p_tipo_entrega    text,
    p_forma_pagamento text,
    p_troco           text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_uid       uuid := auth.uid();
    v_perfil    public.perfis%rowtype;
    v_email     text;
    v_item      jsonb;
    v_prod      public.produtos%rowtype;
    v_est       public.estoque%rowtype;
    v_nome      text;
    v_id_txt    text;
    v_qtd_txt   text;
    v_qtd       integer;
    v_cor       text;
    v_tam       text;
    v_sub_item  numeric(10, 2);
    v_subtotal  numeric(10, 2) := 0;
    v_taxa      numeric(10, 2) := 0;
    v_total     numeric(10, 2);
    v_linhas    jsonb := '[]'::jsonb;
    v_endereco  jsonb := null;
    v_status    text;
    v_pedido_id bigint;
    v_ativa     boolean;
begin
    if v_uid is null then
        raise exception 'LOGIN|Entre na sua conta para finalizar o pedido.';
    end if;

    if p_itens is null or jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) = 0 then
        raise exception 'ITENS|Não há itens no pedido.';
    end if;
    if jsonb_array_length(p_itens) > 50 then
        raise exception 'ITENS|Pedido com itens demais. Divida em dois pedidos.';
    end if;

    if p_tipo_entrega not in ('entrega', 'retirada') then
        raise exception 'ENTREGA|Escolha entre entrega e retirada na loja.';
    end if;
    if p_forma_pagamento not in ('pix', 'cartao', 'dinheiro') then
        raise exception 'PAGAMENTO|Escolha uma forma de pagamento.';
    end if;

    select coalesce((valor #>> '{}')::boolean, true) into v_ativa
      from public.configuracoes where chave = case when p_tipo_entrega = 'entrega' then 'entrega_ativa' else 'retirada_ativa' end;
    if v_ativa is false then
        raise exception 'ENTREGA|Esta opção não está disponível no momento.';
    end if;

    select * into v_perfil from public.perfis where id = v_uid;
    if not found or coalesce(v_perfil.nome, '') = '' then
        raise exception 'DADOS|Complete seu cadastro (nome e telefone) para finalizar o pedido.';
    end if;
    select email into v_email from auth.users where id = v_uid;

    if p_tipo_entrega = 'entrega' then
        if coalesce(v_perfil.rua, '') = '' or coalesce(v_perfil.numero_casa, '') = ''
           or coalesce(v_perfil.bairro, '') = '' or coalesce(v_perfil.cidade, '') = ''
           or coalesce(v_perfil.estado, '') = '' then
            raise exception 'DADOS|Complete seu endereço em "Minha conta > Editar conta" para pedir entrega.';
        end if;
        v_endereco := jsonb_build_object(
            'estado', v_perfil.estado, 'cidade', v_perfil.cidade, 'bairro', v_perfil.bairro,
            'rua', v_perfil.rua, 'numero_casa', v_perfil.numero_casa,
            'ponto_referencia', v_perfil.ponto_referencia
        );
    end if;

    for v_item in select value from jsonb_array_elements(p_itens)
    loop
        v_id_txt  := nullif(trim(coalesce(v_item ->> 'produto_id', '')), '');
        v_nome    := nullif(trim(coalesce(v_item ->> 'nome', '')), '');
        v_cor     := left(trim(coalesce(v_item ->> 'cor', '')), 60);
        v_tam     := left(trim(coalesce(v_item ->> 'tamanho', '')), 20);
        v_qtd_txt := coalesce(v_item ->> 'quantidade', '1');

        if v_qtd_txt !~ '^[0-9]{1,3}$' then
            raise exception 'ITENS|Quantidade inválida.';
        end if;
        v_qtd := v_qtd_txt::integer;
        if v_qtd < 1 or v_qtd > 20 then
            raise exception 'ITENS|Quantidade inválida (de 1 a 20 por peça).';
        end if;

        v_prod := null;
        if v_id_txt is not null then
            select * into v_prod from public.produtos where id = v_id_txt and ativo;
        elsif v_nome is not null then
            select * into v_prod from public.produtos where nome = v_nome and ativo;
        end if;
        if v_prod.id is null then
            raise exception 'PRODUTO|A peça "%" não está mais disponível.', coalesce(v_nome, v_id_txt, '?');
        end if;

        -- estoque: usa a linha mais específica (cor+tamanho > só tamanho > só cor > geral)
        select * into v_est from public.estoque
         where produto_id = v_prod.id
           and cor in (v_cor, '') and tamanho in (v_tam, '')
         order by (cor = '')::int + (tamanho = '')::int
         limit 1
         for update;

        if found then
            if v_est.quantidade < v_qtd then
                raise exception 'ESTOQUE|Só restam % unidade(s) de "%"%.',
                    v_est.quantidade, v_prod.nome,
                    case when v_tam <> '' then ' (tamanho ' || v_tam || ')' else '' end;
            end if;
            update public.estoque
               set quantidade = quantidade - v_qtd
             where produto_id = v_est.produto_id and cor = v_est.cor and tamanho = v_est.tamanho;
        end if;

        v_sub_item := v_prod.preco * v_qtd;
        v_subtotal := v_subtotal + v_sub_item;
        v_linhas := v_linhas || jsonb_build_array(jsonb_build_object(
            'produto_id', v_prod.id, 'nome', v_prod.nome, 'cor', v_cor, 'tamanho', v_tam,
            'quantidade', v_qtd, 'preco_unitario', v_prod.preco, 'subtotal', v_sub_item
        ));
    end loop;

    if p_tipo_entrega = 'entrega' then
        select coalesce((valor #>> '{}')::numeric, 0) into v_taxa
          from public.configuracoes where chave = 'entrega_taxa';
        v_taxa := coalesce(v_taxa, 0);
    end if;

    v_total  := v_subtotal + v_taxa;
    v_status := case when p_forma_pagamento = 'pix' then 'aguardando_pagamento' else 'novo' end;

    insert into public.pedidos (
        user_id, cliente_nome, cliente_email, cliente_telefone, tipo_entrega, endereco,
        forma_pagamento, troco, subtotal, taxa_entrega, total, status
    ) values (
        v_uid, v_perfil.nome, coalesce(v_email, ''), v_perfil.telefone, p_tipo_entrega, v_endereco,
        p_forma_pagamento, left(trim(coalesce(p_troco, '')), 40), v_subtotal, v_taxa, v_total, v_status
    ) returning id into v_pedido_id;

    insert into public.pedido_itens (pedido_id, produto_id, nome, cor, tamanho, preco_unitario, quantidade, subtotal)
    select v_pedido_id, l.produto_id, l.nome, l.cor, l.tamanho, l.preco_unitario, l.quantidade, l.subtotal
      from jsonb_to_recordset(v_linhas) as l(
          produto_id text, nome text, cor text, tamanho text,
          preco_unitario numeric, quantidade integer, subtotal numeric
      );

    return jsonb_build_object(
        'id', v_pedido_id,
        'status', v_status,
        'tipo_entrega', p_tipo_entrega,
        'forma_pagamento', p_forma_pagamento,
        'troco', left(trim(coalesce(p_troco, '')), 40),
        'subtotal', v_subtotal,
        'taxa_entrega', v_taxa,
        'total', v_total,
        'itens', v_linhas,
        'endereco', v_endereco,
        'cliente_nome', v_perfil.nome,
        'cliente_telefone', v_perfil.telefone,
        'cliente_email', coalesce(v_email, '')
    );
end;
$$;

revoke all on function public.criar_pedido(jsonb, text, text, text) from public, anon;
grant execute on function public.criar_pedido(jsonb, text, text, text) to authenticated;


-- ---------------------------------------------------------------------
-- 8) PERMISSÕES (quem pode fazer o quê; as regras de linha acima continuam valendo)
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.produtos, public.estoque, public.configuracoes to anon, authenticated;
grant select, insert, update on public.perfis to authenticated;
grant select, insert, update on public.dados_cliente to authenticated;
grant select on public.pedidos, public.pedido_itens to authenticated;

