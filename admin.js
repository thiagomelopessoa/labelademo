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
        est: { periodo: "30d", de: "", ate: "", agrupar: "day", dados: null, carregando: false, erro: "", token: 0, assinatura: "", tabela: false },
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
        } else if (S.aba === "estatisticas") {
            await carregarEstatisticas(true);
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
        ["estatisticas", "Estatísticas"],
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
                    h("div", { class: "adm-marca" }, "LA BELA MORENA", h("small", null, "Painel da loja")),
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
        else if (id === "estatisticas") carregarEstatisticas();
        desenharAba();
    }

    function desenharAba() {
        const alvo = document.getElementById("adm-conteudo");
        if (!alvo) return;
        const desenho = { pedidos: desenharPedidos, estatisticas: desenharEstatisticas, estoque: desenharEstoque, pecas: desenharPecas, loja: desenharLoja }[S.aba];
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

    /* =====================================================
       ABA: ESTATÍSTICAS
       Venda = pedido PAGO ou ENTREGUE, contado no dia em que o pedido foi feito.
       Datas no fuso de Pernambuco. Os números vêm do banco (04-estatisticas.sql).
       ===================================================== */
    const FUSO = "America/Recife";
    const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    const MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    const DIAS_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
    const DIAS_CURTOS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
    const PERIODOS = [["hoje", "Hoje"], ["7d", "7 dias"], ["30d", "30 dias"], ["mes", "Este mês"], ["mespassado", "Mês passado"], ["ano", "Este ano"], ["tudo", "Tudo"]];

    const hojeRecife = () => new Date().toLocaleDateString("en-CA", { timeZone: FUSO });          // AAAA-MM-DD
    const dataUTC = (t) => { const [a, m, d] = t.split("-").map(Number); return new Date(Date.UTC(a, m - 1, d)); };
    const textoData = (d) => d.toISOString().slice(0, 10);
    function somarDias(t, n) { const d = dataUTC(t); d.setUTCDate(d.getUTCDate() + n); return textoData(d); }
    const diasEntre = (de, ate) => Math.round((dataUTC(ate) - dataUTC(de)) / 86400000) + 1;
    const brData = (t) => { const [a, m, d] = t.slice(0, 10).split("-"); return `${d}/${m}/${a}`; };
    const brDiaMes = (t) => { const [, m, d] = t.slice(0, 10).split("-"); return `${d}/${m}`; };
    const inteiro = (n) => Number(n || 0).toLocaleString("pt-BR");

    function intervaloDe(id) {
        const hoje = hojeRecife();
        const inicioMes = hoje.slice(0, 8) + "01";
        switch (id) {
            case "hoje": return [hoje, hoje];
            case "7d": return [somarDias(hoje, -6), hoje];
            case "30d": return [somarDias(hoje, -29), hoje];
            case "mes": return [inicioMes, hoje];
            case "mespassado": { const fim = somarDias(inicioMes, -1); return [fim.slice(0, 8) + "01", fim]; }
            case "ano": return [hoje.slice(0, 4) + "-01-01", hoje];
            default: return ["2020-01-01", hoje];
        }
    }

    const agrupamentoAutomatico = (dias) => (dias <= 45 ? "day" : dias <= 270 ? "week" : "month");

    function iniciarEstatisticas() {
        const E = S.est;
        if (E.de) return;
        [E.de, E.ate] = intervaloDe(E.periodo);
        E.agrupar = agrupamentoAutomatico(diasEntre(E.de, E.ate));
    }

    async function carregarEstatisticas(silencioso) {
        iniciarEstatisticas();
        const E = S.est;
        const token = ++E.token;
        if (!silencioso) {
            E.carregando = true;
            if (S.aba === "estatisticas") desenharAba();
        }

        const [resumo, serie, ranking] = await Promise.all([
            S.cliente.rpc("estat_resumo", { p_de: E.de, p_ate: E.ate }),
            S.cliente.rpc("estat_serie", { p_de: E.de, p_ate: E.ate, p_agrupar: E.agrupar }),
            S.cliente.rpc("estat_ranking", { p_de: E.de, p_ate: E.ate })
        ]);
        if (token !== E.token) return;      // chegou uma resposta mais nova: esta já não vale

        E.carregando = false;
        const erro = resumo.error || serie.error || ranking.error;
        let mudou = true;
        if (erro) {
            E.erro = textoErro(erro);
            if (!silencioso) E.dados = null;
            if (!silencioso) aviso(E.erro, "erro");
        } else {
            E.erro = "";
            const novo = { resumo: resumo.data, serie: serie.data || [], ranking: ranking.data || [] };
            const assinatura = JSON.stringify(novo);
            mudou = assinatura !== E.assinatura;
            E.assinatura = assinatura;
            E.dados = novo;
        }
        if (S.aba === "estatisticas" && (!silencioso || (mudou && !editandoCampo()))) desenharAba();
    }

    function escolherPeriodo(id) {
        const E = S.est;
        E.periodo = id;
        [E.de, E.ate] = intervaloDe(id);
        E.agrupar = agrupamentoAutomatico(diasEntre(E.de, E.ate));
        carregarEstatisticas();
    }

    /* ---------- dica ao passar o mouse / tocar ---------- */
    let dicaEl = null;
    function mostrarDica(alvo, titulo, linhas) {
        if (!dicaEl) {
            dicaEl = h("div", { class: "adm-dica", role: "tooltip", hidden: true });
            document.body.append(dicaEl);
        }
        dicaEl.replaceChildren(h("b", null, titulo), ...linhas.map((l) => h("span", null, l)));
        dicaEl.hidden = false;
        const barra = alvo.firstElementChild;
        const r = alvo.getBoundingClientRect();
        const b = barra && barra.classList.contains("g-barra") ? barra.getBoundingClientRect() : null;
        const topo = b && b.height > 0 ? b.top : r.bottom - 24;
        const w = dicaEl.offsetWidth, hh = dicaEl.offsetHeight;
        let x = r.left + r.width / 2 - w / 2;
        x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
        let y = topo - hh - 8;
        if (y < 8) y = Math.min(r.bottom + 8, window.innerHeight - hh - 8);
        dicaEl.style.left = x + "px";
        dicaEl.style.top = y + "px";
    }
    const esconderDica = () => { if (dicaEl) dicaEl.hidden = true; };
    document.addEventListener("scroll", esconderDica, true);

    /* ---------- gráfico de colunas (HTML puro, sem biblioteca) ---------- */
    function escalaBonita(max) {
        if (!(max > 0)) return { teto: 1, passo: 0.25 };
        const bruto = max / 4;
        const exp = Math.pow(10, Math.floor(Math.log10(bruto)));
        const f = bruto / exp;
        const base = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
        const passo = base * exp;
        return { teto: Math.ceil(max / passo - 1e-9) * passo, passo };
    }

    function eixoY(v) {
        const num = v >= 10000
            ? new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(v)
            : v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
        return "R$ " + num;
    }

    /* itens: [{ rotulo, valor, titulo, linhas: [texto, ...] }] */
    function colunas(itens, { altura = 200, passoRotulo = 1, descricao = "" } = {}) {
        const max = Math.max(0, ...itens.map((i) => i.valor));
        const { teto, passo } = escalaBonita(max);
        const marcas = [];
        for (let v = 0; v <= teto + 1e-9; v += passo) marcas.push(v);
        const iMax = max > 0 ? itens.findIndex((i) => i.valor === max) : -1;

        const eixo = h("div", { class: "g-y", style: `height:${altura}px`, "aria-hidden": "true" },
            marcas.map((v) => h("span", { style: `bottom:${(v / teto) * 100}%` }, eixoY(v))));
        const grades = h("div", { class: "g-grades", "aria-hidden": "true" },
            marcas.map((v) => h("i", { style: `bottom:${(v / teto) * 100}%` })));

        const fatias = itens.map((item, i) => {
            const pct = (item.valor / teto) * 100;
            const fatia = h("div", {
                class: "g-fatia", tabIndex: 0, role: "img",
                "aria-label": [item.titulo, ...item.linhas].join(", ")
            },
                h("div", { class: "g-barra", style: `height:${pct}%` + (item.valor > 0 ? ";min-height:2px" : "") }),
                i === iMax
                    ? h("span", { class: "g-pico" + (i < 2 ? " esq" : i > itens.length - 3 ? " dir" : ""), style: `bottom:calc(${pct}% + 4px)` }, reais(item.valor))
                    : null,
                i % passoRotulo === 0 ? h("span", { class: "g-x" + (i === 0 ? " esq" : "") }, item.rotulo) : null
            );
            const abrir = () => mostrarDica(fatia, item.titulo, item.linhas);
            fatia.addEventListener("mouseenter", abrir);
            fatia.addEventListener("focus", abrir);
            fatia.addEventListener("click", abrir);
            fatia.addEventListener("mouseleave", esconderDica);
            fatia.addEventListener("blur", esconderDica);
            return fatia;
        });

        return h("div", { class: "grafico", role: "group", "aria-label": descricao },
            eixo,
            h("div", { class: "g-area", style: `height:${altura}px` }, grades, h("div", { class: "g-colunas" }, fatias))
        );
    }

    /* ---------- barras na horizontal (rankings e comparações) ---------- */
    function barraH(pct, fundo) { return h("span", { class: "rk-barra" }, h("i", { style: `width:${Math.max(0, Math.min(100, pct))}%` + (fundo ? ";background:" + fundo : "") })); }

    /* ---------- peças do ranking ---------- */
    function fotoDe(id) {
        const info = catalogo.get(id) || {};
        return info.foto ? h("img", { class: "rk-foto", src: info.foto, alt: "", loading: "lazy" }) : h("span", { class: "rk-foto" });
    }

    function listaRanking(linhas, vazio) {
        if (!linhas.length) return h("p", { class: "est-vazio" }, vazio);
        const max = Math.max(...linhas.map((l) => l.valor));
        return h("ol", { class: "rk-lista" }, linhas.map((l) =>
            h("li", { class: "rk-linha" },
                fotoDe(l.id),
                h("span", { class: "rk-nome" }, l.nome, l.nota ? h("small", null, l.nota) : null),
                h("b", { class: "rk-valor" }, l.texto),
                l.barra || barraH(max ? (l.valor / max) * 100 : 0)
            )));
    }

    function cartaoEst(titulo, sub, ...corpo) {
        return h("section", { class: "est-card" }, h("h3", null, titulo), sub ? h("p", { class: "est-sub" }, sub) : null, corpo);
    }

    /* ---------- a aba inteira ---------- */
    function desenharEstatisticas() {
        iniciarEstatisticas();
        const E = S.est;
        const dias = diasEntre(E.de, E.ate);

        const de = h("input", { class: "adm-campo", type: "date", value: E.de, max: hojeRecife(), "aria-label": "Data inicial" });
        const ate = h("input", { class: "adm-campo", type: "date", value: E.ate, max: hojeRecife(), "aria-label": "Data final" });
        const erroData = h("span", { class: "adm-erro", role: "alert", style: "margin:0;min-height:0" });
        const aplicar = h("button", {
            type: "button", class: "adm-btn pequeno claro",
            onclick: () => {
                if (!de.value || !ate.value) { erroData.textContent = "Escolha as duas datas."; return; }
                if (de.value > ate.value) { erroData.textContent = "A data inicial precisa ser antes da final."; return; }
                if (diasEntre(de.value, ate.value) > 3600) { erroData.textContent = "Escolha um período menor que 10 anos."; return; }
                E.periodo = "custom"; E.de = de.value; E.ate = ate.value;
                E.agrupar = agrupamentoAutomatico(diasEntre(E.de, E.ate));
                carregarEstatisticas();
            }
        }, "Aplicar");

        const grupos = [["day", "Por dia", dias > 93], ["week", "Por semana", dias > 1500], ["month", "Por mês", false]];

        const filtros = h("div", { class: "adm-filtros est-filtros" },
            PERIODOS.map(([id, nome]) => h("button", {
                type: "button", class: "adm-chip" + (E.periodo === id ? " ativo" : ""), onclick: () => escolherPeriodo(id)
            }, nome)),
            h("span", { class: "est-datas" }, de, "até", ate, aplicar, erroData)
        );

        let corpo;
        if (E.carregando && !E.dados) {
            corpo = h("div", { class: "adm-vazio" }, "Carregando as estatísticas...");
        } else if (!E.dados) {
            corpo = h("div", { class: "adm-vazio" },
                E.erro || "Não foi possível carregar.",
                h("div", { style: "margin-top:10px" },
                    h("button", { type: "button", class: "adm-btn pequeno", onclick: () => carregarEstatisticas() }, "Tentar de novo")),
                /não foi possível verificar|function|estat_/i.test(E.erro) ? h("p", { style: "margin-top:8px;font-size:13px" }, "Confira se o 04-estatisticas.sql foi executado no Supabase.") : null);
        } else {
            corpo = estatisticasCorpo(E.dados, grupos);
        }

        return h("div", { class: "est" + (E.carregando && E.dados ? " atualizando" : "") },
            h("p", { class: "est-periodo" }, E.de === E.ate ? brData(E.de) : `${brData(E.de)} a ${brData(E.ate)}`,
                " · conta como venda o pedido pago ou entregue"),
            filtros,
            corpo
        );
    }

    function rotuloSerie(g, iso) {
        const t = iso.slice(0, 10);
        const [a, m, d] = t.split("-").map(Number);
        if (g === "month") return { eixo: `${MESES[m - 1]}/${String(a).slice(2)}`, titulo: `${MESES_LONGOS[m - 1]} de ${a}` };
        if (g === "week") return { eixo: brDiaMes(t), titulo: `Semana de ${brDiaMes(t)} a ${brDiaMes(somarDias(t, 6))}` };
        return { eixo: brDiaMes(t), titulo: `${DIAS_SEMANA[dataUTC(t).getUTCDay()]}, ${brData(t)}` };
    }

    function estatisticasCorpo(dados, grupos) {
        const E = S.est;
        const r = dados.resumo;
        const nPed = (n) => `${inteiro(n)} pedido${Number(n) === 1 ? "" : "s"}`;

        /* números do período */
        const tiles = h("div", { class: "adm-resumo" },
            h("div", { class: "adm-num destaque" }, h("b", null, reais(r.faturamento)), h("span", null, "faturamento")),
            h("div", { class: "adm-num" }, h("b", null, inteiro(r.pedidos)), h("span", null, "pedidos pagos ou entregues")),
            h("div", { class: "adm-num" }, h("b", null, reais(r.ticket_medio)), h("span", null, "ticket médio (por pedido)")),
            h("div", { class: "adm-num" }, h("b", null, inteiro(r.pecas)), h("span", null, "peças vendidas"))
        );
        const fora = [];
        if (r.em_aberto.pedidos) fora.push(`${nPed(r.em_aberto.pedidos)} em aberto (${reais(r.em_aberto.valor)}) aguardando pagamento ou atendimento`);
        if (r.cancelados) fora.push(`${inteiro(r.cancelados)} cancelado${r.cancelados === 1 ? "" : "s"}`);
        const notaFora = fora.length ? h("p", { class: "est-nota" }, "Não entram nas vendas: ", fora.join(" · "), ".") : null;

        /* vendas ao longo do tempo */
        const serie = dados.serie.map((x) => ({ ...x, inicio: String(x.periodo_inicio).slice(0, 10), valor: Number(x.soma_valor), n: x.qtd_pedidos }));
        const passo = Math.max(1, Math.ceil(serie.length / 9));
        const itens = serie.map((x) => {
            const rot = rotuloSerie(E.agrupar, x.inicio);
            return { rotulo: rot.eixo, valor: x.valor, titulo: rot.titulo, linhas: [reais(x.valor), nPed(x.n)] };
        });
        const nomeGrupo = { day: "dia", week: "semana", month: "mês" }[E.agrupar];
        const seletor = h("div", { class: "est-grupos", role: "group", "aria-label": "Agrupar vendas" },
            grupos.map(([id, nome, bloqueado]) => h("button", {
                type: "button", class: "adm-chip" + (E.agrupar === id ? " ativo" : ""), disabled: bloqueado,
                title: bloqueado ? "Período grande demais para esse agrupamento" : null,
                onclick: () => { E.agrupar = id; carregarEstatisticas(); }
            }, nome)));

        const tabela = h("details", { class: "est-tabela", open: E.tabela, ontoggle: (ev) => { E.tabela = ev.target.open; } },
            h("summary", null, "Ver os números em tabela"),
            h("table", null,
                h("thead", null, h("tr", null, h("th", null, "Período"), h("th", null, "Pedidos"), h("th", null, "Vendido"))),
                h("tbody", null, itens.map((i, k) => h("tr", null, h("td", null, i.titulo), h("td", null, serie[k].n), h("td", null, reais(i.valor)))))));

        const temVenda = serie.some((x) => x.valor > 0);
        const cartaoSerie = cartaoEst(
            `Vendas por ${nomeGrupo}`, null,
            h("div", { class: "est-cab" }, seletor),
            temVenda
                ? colunas(itens, { passoRotulo: passo, descricao: `Vendas por ${nomeGrupo}` })
                : h("p", { class: "est-vazio" }, "Nenhuma venda neste período. Pedidos só entram aqui depois de marcados como pagos ou entregues."),
            tabela
        );

        /* entrega x retirada e formas de pagamento */
        const comparacao = (rotulos) => {
            const max = Math.max(...rotulos.map((x) => x.valor));
            return h("ul", { class: "cmp-lista" }, rotulos.map((x) =>
                h("li", { class: "cmp-linha" },
                    h("span", { class: "cmp-nome" }, x.nome, h("small", null, nPed(x.pedidos))),
                    h("b", { class: "cmp-valor" }, reais(x.valor)),
                    barraH(max ? (x.valor / max) * 100 : 0))));
        };
        const t = r.por_tipo, pg = r.por_pagamento;
        const cartaoTipo = cartaoEst("Entrega ou retirada", "Valor vendido em cada uma",
            r.pedidos ? comparacao([
                { nome: "Entrega", pedidos: t.entrega.pedidos, valor: Number(t.entrega.valor) },
                { nome: "Retirada na loja", pedidos: t.retirada.pedidos, valor: Number(t.retirada.valor) }
            ]) : h("p", { class: "est-vazio" }, "Sem vendas no período."));
        const cartaoPag = cartaoEst("Forma de pagamento", "Valor vendido em cada uma",
            r.pedidos ? comparacao([
                { nome: "Pix", pedidos: pg.pix.pedidos, valor: Number(pg.pix.valor) },
                { nome: "Cartão", pedidos: pg.cartao.pedidos, valor: Number(pg.cartao.valor) },
                { nome: "Dinheiro", pedidos: pg.dinheiro.pedidos, valor: Number(pg.dinheiro.valor) }
            ]) : h("p", { class: "est-vazio" }, "Sem vendas no período."));

        /* dia da semana e horário */
        const dsem = r.dia_semana.map((x, i) => ({
            rotulo: DIAS_CURTOS[i], valor: Number(x.valor), titulo: DIAS_SEMANA[(i + 1) % 7], linhas: [reais(x.valor), nPed(x.pedidos)]
        }));
        const hora = r.hora.map((x, i) => ({
            rotulo: i + "h", valor: Number(x.valor), titulo: `${String(i).padStart(2, "0")}:00 às ${String(i).padStart(2, "0")}:59`, linhas: [reais(x.valor), nPed(x.pedidos)]
        }));
        const cartaoDia = cartaoEst("Dia da semana", "Quando mais se vende",
            r.pedidos ? colunas(dsem, { altura: 150, descricao: "Vendas por dia da semana" }) : h("p", { class: "est-vazio" }, "Sem vendas no período."));
        const cartaoHora = cartaoEst("Horário", "Hora em que o pedido foi feito",
            r.pedidos ? colunas(hora, { altura: 150, passoRotulo: 3, descricao: "Vendas por horário" }) : h("p", { class: "est-vazio" }, "Sem vendas no período."));

        /* rankings */
        const rk = dados.ranking.map((x) => ({ id: x.r_produto_id, nome: x.r_nome, comprados: x.r_comprados, valor: Number(x.r_valor), fav: x.r_favoritos, car: x.r_carrinho }));
        const top = (campo, fn, n = 10) => rk.filter((x) => x[campo] > 0).sort((a, b) => b[campo] - a[campo] || a.nome.localeCompare(b.nome)).slice(0, n).map(fn);

        const maisCompradas = top("comprados", (x) => ({ id: x.id, nome: x.nome, nota: reais(x.valor), valor: x.comprados, texto: `${inteiro(x.comprados)} un.` }));
        const maisFav = top("fav", (x) => ({ id: x.id, nome: x.nome, valor: x.fav, texto: inteiro(x.fav) }));
        const maisCarrinho = top("car", (x) => ({ id: x.id, nome: x.nome, valor: x.car, texto: inteiro(x.car) }));

        const desde = r.eventos_desde ? new Date(r.eventos_desde).toLocaleDateString("en-CA", { timeZone: FUSO }) : null;
        const semRegistro = "Ainda sem registros. Os números aparecem quando clientes favoritarem ou colocarem peças no carrinho.";
        const notaDesde = desde
            ? (E.de < desde ? h("p", { class: "est-nota" }, `Favoritos e carrinho só começaram a ser contados em ${brData(desde)}.`) : null)
            : null;

        const parados = rk.filter((x) => x.car >= 3 && x.comprados < x.car)
            .sort((a, b) => (b.car - b.comprados) - (a.car - a.comprados) || a.nome.localeCompare(b.nome)).slice(0, 8);
        const maxCar = Math.max(1, ...parados.map((x) => x.car));
        const listaParados = parados.map((x) => ({
            id: x.id, nome: x.nome, valor: x.car,
            texto: `${inteiro(x.car)} no carrinho · ${inteiro(x.comprados)} comprada${x.comprados === 1 ? "" : "s"}`,
            barra: h("span", { class: "rk-barra" }, h("i", { class: "claro", style: `width:${(x.car / maxCar) * 100}%` }, h("em", { style: `width:${Math.min(100, (x.comprados / x.car) * 100)}%` })))
        }));

        return h("div", null,
            tiles, notaFora,
            cartaoSerie,
            h("div", { class: "est-grid" }, cartaoTipo, cartaoPag),
            h("div", { class: "est-grid" }, cartaoDia, cartaoHora),
            h("h2", { class: "est-titulo" }, "Peças"),
            notaDesde,
            h("div", { class: "est-grid" },
                cartaoEst("Mais compradas", "Peças vendidas no período", listaRanking(maisCompradas, "Nenhuma venda no período.")),
                cartaoEst("Mais favoritadas", "Vezes que foi favoritada", listaRanking(maisFav, desde ? "Nenhuma peça favoritada no período." : semRegistro))),
            h("div", { class: "est-grid" },
                cartaoEst("Mais colocadas no carrinho", "Vezes que foi colocada no carrinho (inclui \"Comprar agora\")", listaRanking(maisCarrinho, desde ? "Nenhuma peça no carrinho no período." : semRegistro)),
                cartaoEst("Vão ao carrinho, mas pouco compram", "Peças com 3 ou mais no carrinho e menos compras. A parte escura da barra são as compras.",
                    listaRanking(listaParados, desde ? "Nenhuma peça nessa situação. É um bom sinal." : semRegistro))),
            h("p", { class: "est-nota", style: "margin-top:14px" },
                "Favoritos e carrinho contam no máximo 1 vez por pessoa, por peça e por dia. Servem como termômetro, não como número exato.")
        );
    }

    iniciar();
})();
