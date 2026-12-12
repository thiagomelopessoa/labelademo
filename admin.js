/* =====================================================
   PAINEL DA LOJA (admin.html)
   Precisa de produtos.js e js.js carregados antes.
   Só quem estiver na tabela "admins" do Supabase consegue ver os dados:
   a proteção é feita no banco (03-painel.sql), não nesta página.
   ===================================================== */
(function () {
    "use strict";

    const raiz = document.getElementById("app");

    /* ---------- utilitários ---------- */

    /* cria elementos sem usar innerHTML: nomes de clientes nunca viram código */
    function h(tag, props, ...filhos) {
        const el = document.createElement(tag);
        if (props) {
            Object.keys(props).forEach((k) => {
                const v = props[k];
                if (v === null || v === undefined || v === false) return;
                if (k === "class") el.className = v;
                else if (k === "dataset") Object.assign(el.dataset, v);
                else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
                else if (k in el) el[k] = v;
                else el.setAttribute(k, v === true ? "" : v);
            });
        }
        filhos.flat(Infinity).forEach((f) => {
            if (f === null || f === undefined || f === false) return;
            el.append(f.nodeType ? f : document.createTextNode(String(f)));
        });
        return el;
    }

    const reais = (n) => Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    function mesmoDia(a, b) {
        return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    }

    function quandoFoi(iso) {
        const d = new Date(iso);
        const min = Math.floor((Date.now() - d.getTime()) / 60000);
        const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
        if (min < 1) return "agora mesmo";
        if (min < 60) return `há ${min} min (${hora})`;
        if (mesmoDia(d, new Date())) return `hoje às ${hora}`;
        return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " às " + hora;
    }

    function linkWhatsapp(telefone) {
        const num = String(telefone || "").replace(/\D/g, "");
        if (num.length < 10) return null;
        return "https://wa.me/" + (num.length <= 11 ? "55" + num : num);
    }

    /* erro do banco ("CODIGO|mensagem") ou do Supabase -> texto simples */
    function textoErro(erro) {
        const msg = String((erro && erro.message) || "");
        if (msg.includes("|")) return msg.split("|").slice(1).join("|").trim();
        const baixo = (msg + " " + ((erro && erro.code) || "")).toLowerCase();
        if (baixo.includes("jwt") || baixo.includes("not authenticated")) return "Sua sessão expirou. Recarregue a página e entre de novo.";
        if (baixo.includes("permission denied") || baixo.includes("row-level security") || (erro && erro.code === "42501")) return "Você não tem permissão para isso.";
        if (baixo.includes("failed to fetch") || baixo.includes("network")) return "Sem conexão com a internet. Tente de novo.";
        if (erro && erro.code === "23505") return "Já existe um registro igual.";
        if (erro && erro.code === "23514") return "Esse valor não é aceito.";
        return "Não foi possível concluir. Tente de novo em instantes.";
    }

    /* ---------- estado ---------- */
    const S = {
        cliente: null,
        email: "",
        aba: "pedidos",
        pedidos: [],
        conhecidos: new Set(),
        primeiraCarga: true,
        assinaturaPedidos: "",
        recentes: new Set(),
        filtroStatus: "andamento",
        filtroTipo: "todos",
        confirmando: null,
        produtos: [],
        estoque: [],
        config: {},
        abertos: new Set(),
        buscaEstoque: "",
        filtroEstoque: "todas",
        buscaPecas: "",
        filtroPecas: "todas",
        aoVivo: false,
        som: localStorage.getItem("painel_som") !== "off",
        canal: null,
        temporizador: null,
        recarga: null,
        titulo: document.title
    };

    const catalogo = new Map((typeof CATALOGO !== "undefined" ? CATALOGO : []).map((p) => [p.id, p]));

    /* ---------- avisos na tela, som e título ---------- */
    let areaAvisos = null;
    function aviso(texto, tipo) {
        if (!areaAvisos) {
            areaAvisos = h("div", { class: "adm-avisos", role: "status", "aria-live": "polite" });
            document.body.append(areaAvisos);
        }
        const el = h("div", { class: "adm-aviso" + (tipo ? " " + tipo : "") }, texto);
        areaAvisos.append(el);
        setTimeout(() => el.remove(), tipo === "erro" ? 6500 : 4200);
    }

    let audio = null;
    function bipe() {
        if (!S.som) return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            if (audio.state === "suspended") audio.resume();
            [660, 880].forEach((freq, i) => {
                const osc = audio.createOscillator();
                const ganho = audio.createGain();
                const t = audio.currentTime + i * 0.18;
                osc.frequency.value = freq;
                ganho.gain.setValueAtTime(0.0001, t);
                ganho.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
                ganho.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
                osc.connect(ganho).connect(audio.destination);
                osc.start(t);
                osc.stop(t + 0.18);
            });
        } catch { /* sem som: tudo bem */ }
    }

    let novosNaoVistos = 0;
    function piscarTitulo() {
        if (document.hasFocus() && !document.hidden) return;
        novosNaoVistos++;
        document.title = `(${novosNaoVistos}) Novo pedido! - Painel`;
    }
    function limparTitulo() {
        novosNaoVistos = 0;
        document.title = S.titulo;
    }
    window.addEventListener("focus", limparTitulo);
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            limparTitulo();
            if (S.cliente) recarregarTudoSilencioso();
        }
    });

    /* ---------- tela: entrada / sem permissão ---------- */
    function telaAviso(titulo, texto, extra) {
        raiz.replaceChildren(
            h("div", { class: "adm-caixa" }, h("h1", null, titulo), h("p", null, texto), extra || null)
        );
    }

    function telaEntrar(mensagem) {
        const erro = h("p", { class: "adm-erro", role: "alert" }, mensagem || "");
        const email = h("input", { type: "email", name: "email", autocomplete: "username", required: true, placeholder: "seu@email.com" });
        const senha = h("input", { type: "password", name: "senha", autocomplete: "current-password", required: true, placeholder: "Sua senha" });
        const botao = h("button", { type: "submit", class: "adm-btn" }, "Entrar no painel");

        const form = h("form", {
            novalidate: true,
            onsubmit: async (ev) => {
                ev.preventDefault();
                erro.textContent = "";
                if (!email.value.trim() || !senha.value) {
                    erro.textContent = "Preencha e-mail e senha.";
                    return;
                }
                botao.disabled = true;
                botao.textContent = "Entrando...";
                const { error } = await S.cliente.auth.signInWithPassword({ email: email.value.trim(), password: senha.value });
                if (error) {
                    erro.textContent = typeof mensagemErroAuth === "function" ? mensagemErroAuth(error) : "Não foi possível entrar.";
                    botao.disabled = false;
                    botao.textContent = "Entrar no painel";
                    return;
                }
                iniciarComSessao();
            }
        },
            h("label", null, "E-mail"), email,
            h("label", null, "Senha"), senha,
            botao, erro
        );

        raiz.replaceChildren(
            h("div", { class: "adm-caixa" },
                h("h1", null, "Painel da loja"),
                h("p", null, "Entre com a conta autorizada da loja."),
                form
            )
        );
        email.focus();
    }

    /* ---------- início ---------- */
    async function iniciar() {
        if (typeof nuvemAtiva === "undefined" || !nuvemAtiva) {
            telaAviso("Falta ligar o Supabase", "Preencha a URL e a chave no js.js (Passo D do LEIA-ME-PASSO-1.txt) e recarregue esta página.");
            return;
        }
        S.cliente = await obterNuvem();
        if (!S.cliente) {
            telaAviso("Sem conexão", "Não foi possível conectar ao servidor. Verifique a internet e recarregue a página.");
            return;
        }
        iniciarComSessao();
    }

    async function iniciarComSessao() {
        const { data } = await S.cliente.auth.getSession();
        const sessao = data && data.session;
        if (!sessao) {
            telaEntrar();
            return;
        }
        S.email = (sessao.user && sessao.user.email) || "";

        const { data: admin, error } = await S.cliente.rpc("eh_admin");
        if (error) {
            telaAviso("Não foi possível verificar o acesso", textoErro(error) + " Se o erro continuar, confira se o 03-painel.sql foi executado.");
            return;
        }
        if (admin !== true) {
            telaAviso(
                "Sem acesso ao painel",
                `A conta ${S.email} não tem permissão de administradora. Peça para liberarem esse e-mail (arquivo 03b-dar-acesso-admin.sql).`,
                h("button", { class: "adm-btn claro", onclick: sair }, "Sair e entrar com outra conta")
            );
            return;
        }

        desenharEstrutura();
        await Promise.all([carregarPedidos(), carregarProdutos(), carregarEstoque(), carregarConfig()]);
        desenharAba();
        ligarAoVivo();
    }

    async function sair() {
        desligarAoVivo();
        try { await S.cliente.auth.signOut(); } catch { /* segue */ }
        location.reload();
    }

    /* ---------- carregar dados ---------- */
    async function carregarPedidos() {
        const { data, error } = await S.cliente
            .from("pedidos")
            .select("*, pedido_itens(*)")
            .order("criado_em", { ascending: false })
            .limit(300);
        if (error) {
            aviso(textoErro(error), "erro");
            return false;
        }

        const assinatura = JSON.stringify(data);
        const mudou = assinatura !== S.assinaturaPedidos;
        S.assinaturaPedidos = assinatura;

        if (!S.primeiraCarga) {
            const novos = data.filter((p) => !S.conhecidos.has(p.id) && p.status !== "cancelado");
            if (novos.length) {
                novos.forEach((p) => S.recentes.add(p.id));
                setTimeout(() => { novos.forEach((p) => S.recentes.delete(p.id)); }, 20000);
                const p = novos[0];
                aviso(
                    novos.length === 1
                        ? `Novo pedido #${p.id}: ${p.cliente_nome} (${p.tipo_entrega === "entrega" ? "entrega" : "retirada"}) - ${reais(p.total)}`
                        : `${novos.length} novos pedidos chegaram!`,
                    "novo"
                );
                bipe();
                piscarTitulo();
            }
        }
        data.forEach((p) => S.conhecidos.add(p.id));
        S.primeiraCarga = false;
        S.pedidos = data;
        return mudou;
    }

    async function carregarProdutos() {
        const { data, error } = await S.cliente.from("produtos").select("id, nome, categoria, preco, ativo").order("nome");
        if (error) { aviso(textoErro(error), "erro"); return; }
        S.produtos = data;
    }

    async function carregarEstoque() {
        const { data, error } = await S.cliente.from("estoque").select("*").order("produto_id");
        if (error) { aviso(textoErro(error), "erro"); return; }
        S.estoque = data;
    }

    async function carregarConfig() {
        const { data, error } = await S.cliente.from("configuracoes").select("*");
        if (error) { aviso(textoErro(error), "erro"); return; }
        S.config = {};
        data.forEach((l) => { S.config[l.chave] = l.valor; });
    }

    function editandoCampo() {
        const a = document.activeElement;
        return !!(a && (a.tagName === "INPUT" || a.tagName === "SELECT") && raiz.contains(a));
    }

    async function recarregarTudoSilencioso() {
        if (!S.cliente || !raiz.querySelector(".adm-main")) return;
        const mudouPedidos = await carregarPedidos();
        if (S.aba === "pedidos") {
            if (mudouPedidos) desenharAba();
            else atualizarHoras();
        } else {
            await carregarEstoque();
            if ((S.aba === "estoque") && !editandoCampo()) desenharAba();
            else desenharContadores();
        }
        desenharContadores();
    }

    /* ---------- ao vivo (Realtime) + atualização de segurança a cada 20 s ---------- */
    function ligarAoVivo() {
        try {
            S.canal = S.cliente
                .channel("painel-pedidos")
                .on("postgres_changes", { event: "*", schema: "public", table: "pedidos" }, () => {
                    clearTimeout(S.recarga);
                    S.recarga = setTimeout(recarregarTudoSilencioso, 350);
                })
                .subscribe((status) => {
                    S.aoVivo = status === "SUBSCRIBED";
                    desenharVivo();
                });
        } catch { /* sem tempo real: só a atualização periódica */ }
        S.temporizador = setInterval(recarregarTudoSilencioso, 20000);
    }

    function desligarAoVivo() {
        clearInterval(S.temporizador);
        try { if (S.canal) S.cliente.removeChannel(S.canal); } catch { /* segue */ }
    }

    /* ---------- estrutura fixa (topo + abas) ---------- */
    const ABAS = [
        ["pedidos", "Pedidos"],
        ["estoque", "Estoque"],
        ["pecas", "Peças na loja"],
        ["loja", "Entrega e retirada"]
    ];

    function desenharEstrutura() {
        const vivo = h("span", { class: "adm-vivo", id: "adm-vivo" }, "Conectando...");
        const botaoSom = h("button", {
            type: "button", class: "adm-btn-topo", id: "adm-som",
            onclick: () => {
                S.som = !S.som;
                localStorage.setItem("painel_som", S.som ? "on" : "off");
                botaoSom.textContent = S.som ? "Som: ligado" : "Som: desligado";
                if (S.som) bipe();
            }
        }, S.som ? "Som: ligado" : "Som: desligado");

        const abas = h("nav", { class: "adm-abas", role: "tablist" },
            ABAS.map(([id, nome]) => h("button", {
                type: "button", role: "tab", class: "adm-aba" + (S.aba === id ? " ativa" : ""), dataset: { aba: id },
                onclick: () => trocarAba(id)
            }, nome, id === "pedidos" ? h("span", { class: "bolinha", id: "bolinha-pedidos", hidden: true }) : null))
        );

        raiz.replaceChildren(
            h("header", { class: "adm-topo" },
                h("div", { class: "adm-topo-linha" },
                    h("div", { class: "adm-marca" }, h("img", { src: "imagens/logooooo.png", alt: "LA BELA MORENA" }), h("small", null, "Painel da loja")),
                    vivo,
                    botaoSom,
                    h("button", { type: "button", class: "adm-btn-topo", onclick: () => recarregarTudoSilencioso().then(() => { desenharAba(); aviso("Atualizado."); }) }, "Atualizar"),
                    h("span", { class: "adm-email", title: S.email }, S.email),
                    h("button", { type: "button", class: "adm-btn-topo", onclick: sair }, "Sair")
                ),
                abas
            ),
            h("main", { class: "adm-main", id: "adm-conteudo" })
        );
        desenharVivo();
    }

    function desenharVivo() {
        const el = document.getElementById("adm-vivo");
        if (!el) return;
        el.classList.toggle("on", S.aoVivo);
        el.textContent = S.aoVivo ? "Ao vivo" : "Atualiza a cada 20 s";
    }

    function trocarAba(id) {
        S.aba = id;
        document.querySelectorAll(".adm-aba").forEach((b) => b.classList.toggle("ativa", b.dataset.aba === id));
        S.confirmando = null;
        if (id === "estoque") carregarEstoque().then(desenharAba);
        else if (id === "loja") carregarConfig().then(desenharAba);
        else if (id === "pecas") carregarProdutos().then(desenharAba);
        desenharAba();
    }

    function desenharAba() {
        const alvo = document.getElementById("adm-conteudo");
        if (!alvo) return;
        const desenho = { pedidos: desenharPedidos, estoque: desenharEstoque, pecas: desenharPecas, loja: desenharLoja }[S.aba];
        alvo.replaceChildren(desenho());
        desenharContadores();
    }

    function desenharContadores() {
        const bolinha = document.getElementById("bolinha-pedidos");
        if (!bolinha) return;
        const n = S.pedidos.filter((p) => p.status === "novo" || p.status === "aguardando_pagamento" || p.status === "pago").length;
        bolinha.textContent = n;
        bolinha.hidden = n === 0;
    }

    function atualizarHoras() {
        document.querySelectorAll("[data-quando]").forEach((el) => { el.textContent = quandoFoi(el.dataset.quando); });
    }

    /* =====================================================
       ABA: PEDIDOS
       ===================================================== */
    const ROTULO = {
        novo: "Novo",
        aguardando_pagamento: "Aguardando Pix",
        pago: "Pago",
        entregue: "Concluído",
        cancelado: "Cancelado"
    };
    const FORMA = { pix: "Pix", cartao: "Cartão", dinheiro: "Dinheiro" };

    function rotuloStatus(p) {
        if (p.status === "entregue") return p.tipo_entrega === "entrega" ? "Entregue" : "Retirado";
        return ROTULO[p.status] || p.status;
    }

    function enderecoTexto(e) {
        if (!e) return "";
        const rua = [e.rua, e.numero_casa].filter(Boolean).join(", ");
        const lugar = [e.bairro, [e.cidade, e.estado].filter(Boolean).join("/")].filter(Boolean).join(" - ");
        return [rua, lugar].filter(Boolean).join(" - ");
    }

    function desenharPedidos() {
        const hoje = new Date();
        const deHoje = S.pedidos.filter((p) => mesmoDia(new Date(p.criado_em), hoje) && p.status !== "cancelado");
        const faturadoHoje = deHoje.reduce((s, p) => s + Number(p.total), 0);
        const novos = S.pedidos.filter((p) => p.status === "novo").length;
        const aguardando = S.pedidos.filter((p) => p.status === "aguardando_pagamento");
        const aReceber = aguardando.reduce((s, p) => s + Number(p.total), 0);
        const paraEntregar = S.pedidos.filter((p) => p.status === "pago" || p.status === "novo").length;

        const resumo = h("div", { class: "adm-resumo" },
            h("div", { class: "adm-num destaque" }, h("b", null, reais(faturadoHoje)), h("span", null, `vendido hoje (${deHoje.length} pedido${deHoje.length === 1 ? "" : "s"})`)),
            h("div", { class: "adm-num" + (novos ? " alerta" : "") }, h("b", null, novos), h("span", null, "pedidos novos para atender")),
            h("div", { class: "adm-num" + (aguardando.length ? " alerta" : "") }, h("b", null, aguardando.length), h("span", null, `aguardando Pix (${reais(aReceber)})`)),
            h("div", { class: "adm-num" }, h("b", null, paraEntregar), h("span", null, "para entregar ou retirar"))
        );

        const grupos = [
            ["andamento", "Em andamento", (p) => ["novo", "aguardando_pagamento", "pago"].includes(p.status)],
            ["entregue", "Concluídos", (p) => p.status === "entregue"],
            ["cancelado", "Cancelados", (p) => p.status === "cancelado"],
            ["todos", "Todos", () => true]
        ];
        const tipos = [["todos", "Entrega e retirada"], ["entrega", "Só entrega"], ["retirada", "Só retirada"]];

        const filtros = h("div", { class: "adm-filtros" },
            grupos.map(([id, nome, fn]) =>
                h("button", {
                    type: "button", class: "adm-chip" + (S.filtroStatus === id ? " ativo" : ""),
                    onclick: () => { S.filtroStatus = id; desenharAba(); }
                }, nome, h("small", null, S.pedidos.filter(fn).length))
            ),
            h("span", { class: "sep" }),
            tipos.map(([id, nome]) =>
                h("button", {
                    type: "button", class: "adm-chip" + (S.filtroTipo === id ? " ativo" : ""),
                    onclick: () => { S.filtroTipo = id; desenharAba(); }
                }, nome)
            )
        );

        const filtroFn = grupos.find((g) => g[0] === S.filtroStatus)[2];
        const lista = S.pedidos
            .filter(filtroFn)
            .filter((p) => S.filtroTipo === "todos" || p.tipo_entrega === S.filtroTipo);

        return h("div", null,
            resumo,
            filtros,
            lista.length
                ? h("div", { class: "adm-lista" }, lista.map(cartaoPedido))
                : h("div", { class: "adm-vazio" },
                    S.pedidos.length === 0
                        ? "Ainda não chegou nenhum pedido. Quando alguém comprar, ele aparece aqui sozinho."
                        : "Nenhum pedido neste filtro.")
        );
    }

    function cartaoPedido(p) {
        const itens = (p.pedido_itens || []).slice().sort((a, b) => a.id - b.id);
        const wa = linkWhatsapp(p.cliente_telefone);
        const entrega = p.tipo_entrega === "entrega";

        const acoes = [];
        const botao = (texto, novoStatus, classe) => h("button", {
            type: "button", class: "adm-btn pequeno " + (classe || ""),
            onclick: (ev) => mudarStatus(p, novoStatus, ev.currentTarget)
        }, texto);

        if (S.confirmando === p.id) {
            acoes.push(
                h("span", { class: "aviso-conf" }, "Cancelar este pedido? As peças voltam ao estoque."),
                botao("Sim, cancelar pedido", "cancelado", "perigo-forte"),
                h("button", { type: "button", class: "adm-btn pequeno claro", onclick: () => { S.confirmando = null; desenharAba(); } }, "Voltar")
            );
        } else {
            if (p.status === "aguardando_pagamento") acoes.push(botao("Confirmar pagamento do Pix", "pago", "verde"));
            if (p.status === "novo") acoes.push(botao("Marcar como pago", "pago", "verde"));
            if (p.status === "novo" || p.status === "pago") acoes.push(botao(entrega ? "Marcar como entregue" : "Marcar como retirado", "entregue", ""));
            if (p.status !== "cancelado") {
                acoes.push(h("span", { class: "sep" }));
                acoes.push(h("button", {
                    type: "button", class: "adm-btn pequeno perigo",
                    onclick: () => { S.confirmando = p.id; desenharAba(); }
                }, "Cancelar pedido"));
            }
        }

        return h("article", { class: `pedido st-${p.status}` + (S.recentes.has(p.id) ? " recem" : ""), dataset: { pedido: p.id } },
            h("div", { class: "pedido-topo" },
                h("span", { class: "pedido-num" }, "#" + p.id),
                h("span", { class: "pedido-hora", dataset: { quando: p.criado_em } }, quandoFoi(p.criado_em)),
                h("span", { class: "selo " + (entrega ? "entrega" : "retirada") }, entrega ? "Entrega" : "Retirada na loja"),
                h("span", { class: "selo s-" + p.status }, rotuloStatus(p))
            ),
            h("div", { class: "pedido-corpo" },
                h("div", null,
                    h("h4", null, "Cliente"),
                    h("p", null, h("b", null, p.cliente_nome)),
                    h("p", null, wa ? h("a", { href: wa, target: "_blank", rel: "noopener noreferrer" }, p.cliente_telefone) : (p.cliente_telefone || "sem telefone")),
                    entrega
                        ? [h("h4", null, "Entregar em"), h("p", null, enderecoTexto(p.endereco) || "endereço não informado"),
                            p.endereco && p.endereco.ponto_referencia ? h("p", null, "Referência: " + p.endereco.ponto_referencia) : null]
                        : [h("h4", null, "Retirada"), h("p", null, "O cliente busca na loja.")],
                    h("h4", null, "Pagamento"),
                    h("p", null, FORMA[p.forma_pagamento] || p.forma_pagamento),
                    p.forma_pagamento === "dinheiro" && p.troco ? h("div", { class: "pedido-aviso" }, "Troco para: " + p.troco) : null,
                    p.status === "aguardando_pagamento" ? h("div", { class: "pedido-aviso" }, "Confira o Pix no app do banco e depois confirme aqui. Enquanto isso, as peças ficam reservadas.") : null
                ),
                h("div", null,
                    h("h4", null, "Peças"),
                    h("ul", { class: "pedido-itens" },
                        itens.map((i) => h("li", null,
                            h("span", null,
                                h("span", { class: "qtd" }, i.quantidade + "×"), i.nome,
                                [i.cor, i.tamanho].filter(Boolean).length
                                    ? h("span", { class: "opc" }, [i.cor && "Cor: " + i.cor, i.tamanho && "Tam: " + i.tamanho].filter(Boolean).join(" · "))
                                    : null
                            ),
                            h("span", { class: "val" }, reais(i.subtotal))
                        ))
                    ),
                    h("div", { class: "pedido-totais" },
                        h("div", { class: "linha" }, h("span", null, "Peças"), h("span", null, reais(p.subtotal))),
                        entrega ? h("div", { class: "linha" }, h("span", null, "Taxa de entrega"), h("span", null, reais(p.taxa_entrega))) : null,
                        h("div", { class: "linha total" }, h("span", null, "Total"), h("span", null, reais(p.total)))
                    )
                )
            ),
            acoes.length ? h("div", { class: "pedido-acoes" }, acoes) : null
        );
    }

    async function mudarStatus(p, novo, botao) {
        document.querySelectorAll(`[data-pedido="${p.id}"] button`).forEach((b) => { b.disabled = true; });
        if (botao) botao.textContent = "Salvando...";
        const { error } = await S.cliente.rpc("mudar_status_pedido", { p_id: p.id, p_status: novo });
        S.confirmando = null;
        if (error) {
            aviso(textoErro(error), "erro");
        } else {
            aviso(novo === "cancelado"
                ? `Pedido #${p.id} cancelado. As peças voltaram ao estoque.`
                : `Pedido #${p.id}: ${novo === "entregue" ? (p.tipo_entrega === "entrega" ? "entregue" : "retirado") : "pago"}.`);
        }
        await carregarPedidos();
        if (novo === "cancelado") await carregarEstoque();
        desenharAba();
    }

    /* =====================================================
       ABA: ESTOQUE
       ===================================================== */
    function linhasDe(id) {
        return S.estoque
            .filter((l) => l.produto_id === id)
            .sort((a, b) => (a.cor + "|" + a.tamanho).localeCompare(b.cor + "|" + b.tamanho, "pt-BR", { numeric: true }));
    }

    function resumoEstoque(id) {
        const l = linhasDe(id);
        if (!l.length) return { classe: "livre", texto: "Sem controle", ordem: 3 };
        const total = l.reduce((s, x) => s + x.quantidade, 0);
        if (total === 0) return { classe: "fim", texto: "Esgotada", ordem: 0 };
        if (l.some((x) => x.quantidade === 0)) return { classe: "baixo", texto: `${total} un. - tem opção esgotada`, ordem: 1 };
        if (l.some((x) => x.quantidade <= 2)) return { classe: "baixo", texto: `${total} un. - estoque baixo`, ordem: 1 };
        return { classe: "ok", texto: `${total} em estoque`, ordem: 2 };
    }

    function desenharEstoque() {
        const busca = h("input", {
            class: "adm-campo", type: "search", placeholder: "Buscar peça pelo nome...", value: S.buscaEstoque,
            oninput: (ev) => {
                S.buscaEstoque = ev.target.value;
                const pos = ev.target.selectionStart;
                desenharAba();
                const novo = document.querySelector(".adm-barra input[type=search]");
                if (novo) { novo.focus(); novo.setSelectionRange(pos, pos); }
            }
        });
        const filtros = [["todas", "Todas"], ["atencao", "Precisam de atenção"], ["controladas", "Com estoque controlado"], ["livres", "Sem controle"]];
        const barra = h("div", { class: "adm-barra" }, busca);
        const chips = h("div", { class: "adm-filtros" }, filtros.map(([id, nome]) =>
            h("button", { type: "button", class: "adm-chip" + (S.filtroEstoque === id ? " ativo" : ""), onclick: () => { S.filtroEstoque = id; desenharAba(); } }, nome)
        ));

        const termo = S.buscaEstoque.trim().toLowerCase();
        let lista = S.produtos.filter((p) => !termo || p.nome.toLowerCase().includes(termo));
        lista = lista.filter((p) => {
            const r = resumoEstoque(p.id);
            if (S.filtroEstoque === "atencao") return r.classe === "fim" || r.classe === "baixo";
            if (S.filtroEstoque === "controladas") return r.classe !== "livre";
            if (S.filtroEstoque === "livres") return r.classe === "livre";
            return true;
        });
        if (S.filtroEstoque === "atencao") lista.sort((a, b) => resumoEstoque(a.id).ordem - resumoEstoque(b.id).ordem);

        return h("div", null,
            h("p", { class: "dica", style: "color:var(--suave);font-size:13.5px;margin-bottom:12px" },
                "Peça sem nenhuma linha de estoque = sem controle (sempre disponível). Para controlar, abra a peça e adicione as quantidades. Quando chega a 0, a opção aparece riscada na loja."),
            barra, chips,
            lista.length ? lista.map(itemEstoque) : h("div", { class: "adm-vazio" }, S.produtos.length ? "Nenhuma peça encontrada." : "Nenhuma peça cadastrada. Rode o 02-produtos.sql no Supabase.")
        );
    }

    function itemEstoque(p) {
        const info = catalogo.get(p.id) || {};
        const r = resumoEstoque(p.id);
        const aberto = S.abertos.has(p.id);
        return h("div", { class: "item" + (p.ativo ? "" : " oculta"), dataset: { produto: p.id } },
            h("div", { class: "item-linha" },
                info.foto ? h("img", { class: "item-foto", src: info.foto, alt: "", loading: "lazy" }) : h("div", { class: "item-foto" }),
                h("div", { class: "item-nome" }, h("b", null, p.nome), h("small", null, (p.ativo ? "" : "Oculta da loja · ") + reais(p.preco))),
                h("span", { class: "etiqueta " + r.classe }, r.texto),
                h("button", {
                    type: "button", class: "adm-btn pequeno " + (aberto ? "claro" : ""),
                    "aria-expanded": aberto ? "true" : "false",
                    onclick: () => { aberto ? S.abertos.delete(p.id) : S.abertos.add(p.id); desenharAba(); }
                }, aberto ? "Fechar" : "Editar")
            ),
            aberto ? editorEstoque(p, info) : null
        );
    }

    function editorEstoque(p, info) {
        const linhas = linhasDe(p.id);
        const cores = (info.cores || []).map((c) => c.nome);
        const tamanhos = info.tamanhos || [];

        const tabela = linhas.length
            ? h("table", { class: "est-tabela" },
                h("thead", null, h("tr", null, h("th", null, "Cor"), h("th", null, "Tamanho"), h("th", null, "Quantidade"), h("th", null, ""))),
                h("tbody", null, linhas.map((l) => linhaEstoque(l)))
            )
            : h("p", { class: "dica" }, "Esta peça está sem controle de estoque: sempre pode ser comprada. Adicione uma linha abaixo para controlar.");

        const selCor = h("select", { class: "adm-campo", "aria-label": "Cor" },
            h("option", { value: "" }, "Qualquer cor"), cores.map((c) => h("option", { value: c }, c)));
        const selTam = h("select", { class: "adm-campo", "aria-label": "Tamanho" },
            h("option", { value: "" }, "Qualquer tamanho"), tamanhos.map((t) => h("option", { value: t }, t)));
        const qtd = h("input", { class: "adm-campo", type: "number", min: "0", max: "9999", step: "1", value: "1", "aria-label": "Quantidade" });
        const msg = h("span", { class: "adm-erro", role: "alert", style: "margin:0;min-height:0" });

        const adicionar = h("button", {
            type: "button", class: "adm-btn pequeno",
            onclick: async (ev) => {
                const btn = ev.currentTarget;
                msg.textContent = "";
                const n = Number(qtd.value);
                if (!Number.isInteger(n) || n < 0 || n > 9999) { msg.textContent = "Digite uma quantidade de 0 a 9999."; return; }
                btn.disabled = true;
                const { error } = await S.cliente.from("estoque").insert({ produto_id: p.id, cor: selCor.value, tamanho: selTam.value, quantidade: n });
                if (error) {
                    msg.textContent = error.code === "23505" ? "Já existe uma linha para essa cor e tamanho. Altere a quantidade dela." : textoErro(error);
                    btn.disabled = false;
                    return;
                }
                await carregarEstoque();
                desenharAba();
            }
        }, "Adicionar");

        const novo = h("div", { class: "est-novo" }, selCor, selTam, qtd, adicionar, msg);

        /* atalhos: uma linha por tamanho / parar de controlar */
        const extras = [];
        if (tamanhos.length) {
            const inicial = h("input", { class: "adm-campo", type: "number", min: "0", max: "9999", value: "5", "aria-label": "Quantidade inicial por tamanho" });
            extras.push(h("div", { class: "est-extra" },
                "Atalho: criar uma linha para cada tamanho com",
                inicial, "un.",
                h("button", {
                    type: "button", class: "adm-btn pequeno claro",
                    onclick: async (ev) => {
                        const btn = ev.currentTarget;
                        const n = Number(inicial.value);
                        if (!Number.isInteger(n) || n < 0 || n > 9999) { aviso("Digite uma quantidade de 0 a 9999.", "erro"); return; }
                        const faltam = tamanhos.filter((t) => !linhas.some((l) => l.cor === "" && l.tamanho === t));
                        if (!faltam.length) { aviso("Todos os tamanhos já têm linha."); return; }
                        btn.disabled = true;
                        const { error } = await S.cliente.from("estoque").insert(faltam.map((t) => ({ produto_id: p.id, cor: "", tamanho: t, quantidade: n })));
                        if (error) { aviso(textoErro(error), "erro"); btn.disabled = false; return; }
                        await carregarEstoque();
                        desenharAba();
                    }
                }, "Criar linhas")
            ));
        }
        if (linhas.length) {
            const confirmar = S.confirmando === "parar:" + p.id;
            extras.push(h("div", { class: "est-extra" },
                confirmar
                    ? [h("span", { style: "color:var(--vermelho)" }, "Apagar todas as linhas e deixar a peça sem controle?"),
                        h("button", {
                            type: "button", class: "adm-btn pequeno perigo-forte",
                            onclick: async () => {
                                const { error } = await S.cliente.from("estoque").delete().eq("produto_id", p.id);
                                S.confirmando = null;
                                if (error) aviso(textoErro(error), "erro");
                                await carregarEstoque();
                                desenharAba();
                            }
                        }, "Sim, apagar"),
                        h("button", { type: "button", class: "adm-btn pequeno claro", onclick: () => { S.confirmando = null; desenharAba(); } }, "Voltar")]
                    : h("button", { type: "button", class: "adm-btn pequeno perigo", onclick: () => { S.confirmando = "parar:" + p.id; desenharAba(); } }, "Parar de controlar o estoque desta peça")
            ));
        }

        return h("div", { class: "estoque-editor" },
            tabela,
            h("div", { class: "dica", style: "margin:6px 0 4px" }, "Nova linha de estoque:"),
            novo,
            extras,
            h("p", { class: "dica", style: "margin-top:12px;font-size:12.5px" },
                "Dica: \"Qualquer cor\" ou \"Qualquer tamanho\" vale para todas as opções. Se existir uma linha mais específica (ex.: cor Preto, tamanho M), ela é usada no lugar da geral.")
        );
    }

    function linhaEstoque(l) {
        const chave = (n) => S.cliente.from("estoque").update({ quantidade: n })
            .eq("produto_id", l.produto_id).eq("cor", l.cor).eq("tamanho", l.tamanho).select();

        async function salvar(n, campo) {
            if (!Number.isInteger(n) || n < 0 || n > 9999) {
                aviso("Digite uma quantidade de 0 a 9999.", "erro");
                desenharAba();
                return;
            }
            if (n === l.quantidade) return;
            if (campo) campo.disabled = true;
            const { data, error } = await chave(n);
            if (error || !data || !data.length) {
                aviso(error ? textoErro(error) : "Não foi possível salvar.", "erro");
            } else {
                l.quantidade = n;
            }
            await carregarEstoque();
            desenharAba();
        }

        const campo = h("input", {
            type: "number", min: "0", max: "9999", step: "1", value: String(l.quantidade), "aria-label": "Quantidade",
            onchange: (ev) => salvar(Number(ev.target.value), ev.target),
            onkeydown: (ev) => { if (ev.key === "Enter") ev.target.blur(); }
        });

        return h("tr", null,
            h("td", null, l.cor || "Qualquer cor"),
            h("td", null, l.tamanho || "Qualquer tamanho"),
            h("td", null,
                h("span", { class: "est-qtd" },
                    h("button", { type: "button", "aria-label": "Diminuir", disabled: l.quantidade <= 0, onclick: (ev) => { ev.currentTarget.disabled = true; salvar(l.quantidade - 1); } }, "−"),
                    campo,
                    h("button", { type: "button", "aria-label": "Aumentar", disabled: l.quantidade >= 9999, onclick: (ev) => { ev.currentTarget.disabled = true; salvar(l.quantidade + 1); } }, "+")
                ),
                l.quantidade === 0 ? h("span", { class: "est-zero" }, " esgotado") : null
            ),
            h("td", null,
                h("button", {
                    type: "button", class: "adm-btn pequeno perigo",
                    onclick: async (ev) => {
                        ev.currentTarget.disabled = true;
                        const { error } = await S.cliente.from("estoque").delete()
                            .eq("produto_id", l.produto_id).eq("cor", l.cor).eq("tamanho", l.tamanho);
                        if (error) aviso(textoErro(error), "erro");
                        await carregarEstoque();
                        desenharAba();
                    }
                }, "Remover")
            )
        );
    }

    /* =====================================================
       ABA: PEÇAS NA LOJA (mostrar / ocultar)
       ===================================================== */
    const CATEGORIAS = { conjuntos: "Conjuntos", cropped: "Cropped", blusas: "Blusas", calcas: "Calças", vestidos: "Vestidos" };

    function desenharPecas() {
        const ocultas = S.produtos.filter((p) => !p.ativo).length;
        const busca = h("input", {
            class: "adm-campo", type: "search", placeholder: "Buscar peça pelo nome...", value: S.buscaPecas,
            oninput: (ev) => {
                S.buscaPecas = ev.target.value;
                const pos = ev.target.selectionStart;
                desenharAba();
                const novo = document.querySelector(".adm-barra input[type=search]");
                if (novo) { novo.focus(); novo.setSelectionRange(pos, pos); }
            }
        });
        const filtros = [["todas", "Todas", S.produtos.length], ["ocultas", "Só as ocultas", ocultas]]
            .concat(Object.keys(CATEGORIAS).map((c) => [c, CATEGORIAS[c], S.produtos.filter((p) => p.categoria === c).length]));

        const termo = S.buscaPecas.trim().toLowerCase();
        const lista = S.produtos
            .filter((p) => !termo || p.nome.toLowerCase().includes(termo))
            .filter((p) => S.filtroPecas === "todas" ? true : S.filtroPecas === "ocultas" ? !p.ativo : p.categoria === S.filtroPecas);

        return h("div", null,
            h("p", { style: "color:var(--suave);font-size:13.5px;margin-bottom:12px" },
                ocultas
                    ? `${ocultas} peça${ocultas === 1 ? "" : "s"} oculta${ocultas === 1 ? "" : "s"} da loja agora. `
                    : "Todas as peças estão visíveis na loja. ",
                "Peça oculta some das páginas da loja e não pode ser comprada, mas continua aqui para você mostrar de novo quando quiser."),
            h("div", { class: "adm-barra" }, busca),
            h("div", { class: "adm-filtros" }, filtros.map(([id, nome, n]) =>
                h("button", { type: "button", class: "adm-chip" + (S.filtroPecas === id ? " ativo" : ""), onclick: () => { S.filtroPecas = id; desenharAba(); } }, nome, h("small", null, n))
            )),
            lista.length ? lista.map(itemPeca) : h("div", { class: "adm-vazio" }, "Nenhuma peça encontrada.")
        );
    }

    function itemPeca(p) {
        const info = catalogo.get(p.id) || {};
        const chave = h("input", {
            type: "checkbox", checked: p.ativo, "aria-label": `${p.nome}: visível na loja`,
            onchange: async (ev) => {
                const novo = ev.target.checked;
                ev.target.disabled = true;
                const { data, error } = await S.cliente.from("produtos").update({ ativo: novo }).eq("id", p.id).select();
                if (error || !data || !data.length) {
                    aviso(error ? textoErro(error) : "Não foi possível salvar.", "erro");
                } else {
                    p.ativo = novo;
                    aviso(novo ? `"${p.nome}" voltou para a loja.` : `"${p.nome}" foi ocultada da loja.`);
                }
                desenharAba();
            }
        });
        return h("div", { class: "item" + (p.ativo ? "" : " oculta"), dataset: { produto: p.id } },
            h("div", { class: "item-linha" },
                info.foto ? h("img", { class: "item-foto", src: info.foto, alt: "", loading: "lazy" }) : h("div", { class: "item-foto" }),
                h("div", { class: "item-nome" }, h("b", null, p.nome), h("small", null, (CATEGORIAS[p.categoria] || p.categoria) + " · " + reais(p.preco))),
                h("span", { class: "etiqueta " + (p.ativo ? "ok" : "fim") }, p.ativo ? "Na loja" : "Oculta"),
                h("label", { class: "chave", title: p.ativo ? "Clique para ocultar" : "Clique para mostrar" }, chave, h("span"))
            )
        );
    }

    /* =====================================================
       ABA: ENTREGA E RETIRADA (configurações)
       ===================================================== */
    function desenharLoja() {
        const interruptor = (chaveCfg, titulo, descricao) => {
            const ligado = S.config[chaveCfg] !== false;
            const campo = h("input", {
                type: "checkbox", checked: ligado, "aria-label": titulo,
                onchange: async (ev) => {
                    const valor = ev.target.checked;
                    ev.target.disabled = true;
                    const { error } = await S.cliente.from("configuracoes").upsert({ chave: chaveCfg, valor }, { onConflict: "chave" });
                    if (error) aviso(textoErro(error), "erro");
                    else aviso(`${titulo}: ${valor ? "ligada" : "desligada"}.`);
                    await carregarConfig();
                    desenharAba();
                }
            });
            return h("div", { class: "cfg" },
                h("div", { class: "cfg-texto" }, h("b", null, titulo), h("small", null, descricao)),
                h("span", { class: "etiqueta " + (ligado ? "ok" : "fim") }, ligado ? "Ligada" : "Desligada"),
                h("label", { class: "chave" }, campo, h("span"))
            );
        };

        const taxaAtual = Number(S.config.entrega_taxa || 0);
        const taxa = h("input", {
            class: "adm-campo", type: "text", inputMode: "decimal", value: taxaAtual.toFixed(2).replace(".", ","), "aria-label": "Taxa de entrega em reais"
        });
        const retorno = h("span", { class: "cfg-ok", role: "status" });
        const salvar = h("button", {
            type: "button", class: "adm-btn pequeno",
            onclick: async (ev) => {
                const btn = ev.currentTarget;
                retorno.textContent = "";
                retorno.style.color = "";
                const n = Number(taxa.value.trim().replace(/\s|R\$/g, "").replace(",", "."));
                if (!Number.isFinite(n) || n < 0 || n > 1000) {
                    retorno.style.color = "var(--vermelho)";
                    retorno.textContent = "Digite um valor entre 0 e 1000. Exemplo: 8,50";
                    return;
                }
                btn.disabled = true;
                const valor = Math.round(n * 100) / 100;
                const { error } = await S.cliente.from("configuracoes").upsert({ chave: "entrega_taxa", valor }, { onConflict: "chave" });
                if (error) {
                    retorno.style.color = "var(--vermelho)";
                    retorno.textContent = textoErro(error);
                    btn.disabled = false;
                    return;
                }
                await carregarConfig();
                desenharAba();
                aviso(`Taxa de entrega salva: ${reais(valor)}.`);
            }
        }, "Salvar taxa");

        return h("div", null,
            interruptor("entrega_ativa", "Entrega", "Desligue para parar de aceitar pedidos com entrega (por exemplo, quando não há quem entregue)."),
            interruptor("retirada_ativa", "Retirada na loja", "Desligue para parar de aceitar pedidos para retirar na loja."),
            h("div", { class: "cfg" },
                h("div", { class: "cfg-texto" }, h("b", null, "Taxa de entrega"), h("small", null, "Valor fixo somado ao pedido quando o cliente escolhe entrega. Use 0 para entrega grátis.")),
                h("div", { class: "cfg-valor" }, "R$", taxa, salvar)
            ),
            h("div", { style: "min-height:20px;padding:0 4px" }, retorno),
            h("p", { style: "color:var(--suave);font-size:13px;margin-top:8px" },
                "As mudanças valem para os próximos pedidos, assim que o cliente abrir ou recarregar o carrinho.")
        );
    }

    iniciar();
})();
