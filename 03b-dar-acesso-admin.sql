-- =====================================================================
-- LIBERAR O PAINEL (admin.html) PARA UMA PESSOA
--
-- 1) A pessoa precisa ter CRIADO UMA CONTA no site antes (login.html).
-- 2) Na linha "v_email" mais abaixo, troque o texto de exemplo pelo e-mail
--    dessa conta (mantenha as aspas).
-- 3) Cole no SQL Editor e clique em RUN.
--
-- Pode rodar uma vez para a dona e outra para você (cada um com seu e-mail).
-- Para tirar o acesso:   delete from public.admins where user_id =
--                        (select id from auth.users where email = 'email@aqui.com');
-- =====================================================================
do $$
declare
    v_email text := lower(trim('tpessoademelo@gmail.com'));
    v_id    uuid;
begin
    select id into v_id from auth.users where lower(email) = v_email;
    if v_id is null then
        raise exception 'Nenhuma conta com o e-mail "%". A pessoa precisa criar a conta no site primeiro.', v_email;
    end if;

    insert into public.admins (user_id) values (v_id) on conflict do nothing;
    raise notice 'Pronto: % agora tem acesso ao painel.', v_email;
end
$$;
