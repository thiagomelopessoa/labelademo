/* =====================================================
   DADOS DA LOJA - edite só aqui (rodapé, WhatsApp e páginas)
   ===================================================== */
const LOJA = {
    nome: "LA BELA MORENA",
    whatsapp: "5581999999999",                       // 55 + DDD + número (só dígitos)
    telefone: "(81) 9 9999-9999",
    instagram: "https://www.instagram.com/usario",   // troque pelo @ da loja
    endereco: ["Praça de Laia, Rua São Miguel, nº 30", "Paudalho - PE"],
    mapa: "https://maps.app.goo.gl/G3upQVXymR9kEvnH7",
    horarios: [
        ["Seg. à Sex.", "8h às 17h30"],
        ["Sábado", "8h às 17h"],
        ["Loja virtual", "sempre aberta"]
    ],

    // Conta online (Supabase): cole aqui os dados do seu projeto (veja o LEIA-ME-PASSO-1.txt)
    // url:   "https://xxxxxxxx.supabase.co"
    // chave: a chave "anon" ou "publishable" (a pública). NUNCA use a "service_role" / "secret".
    supabase: {
        url: "https://oxgnvzqumdfypzxrucdb.supabase.co",
        chave: "sb_publishable_SOi6dgLgRayyiVQjLM8fgg_RIqFW_ks"
    }
};

/* link do WhatsApp da loja, com mensagem pronta (opcional) */
function urlWhatsapp(mensagem) {
    return "https://wa.me/" + LOJA.whatsapp + (mensagem ? "?text=" + encodeURIComponent(mensagem) : "");
}

/* ---------- RODAPÉ (aparece em todas as páginas, menos no login) ---------- */
(function montarRodape() {
    if (document.body.classList.contains("pagina-login")) return;

    // fonte do rodapé
    if (!document.getElementById("fonte-rodape")) {
        const fonte = document.createElement("link");
        fonte.id = "fonte-rodape";
        fonte.rel = "stylesheet";
        fonte.href = "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap";
        document.head.appendChild(fonte);
    }

    let rodape = document.querySelector("footer");
    if (!rodape) {
        rodape = document.createElement("footer");
        document.body.appendChild(rodape);
    }
    rodape.className = "rodape";

    const msgTroca = "Olá! Gostaria de solicitar uma troca/devolução.\nNome: \nPeça: \nMotivo: ";
    const links = [
        ["Quem nós somos", "institucional.html#quem-somos"],
        ["Política de privacidade", "institucional.html#privacidade"],
        ["Troca e devolução", "institucional.html#troca-devolucao"],
        ["Solicite sua troca", urlWhatsapp(msgTroca), true],
        ["Prazo de entrega", "institucional.html#entrega"],
        ["Formas de pagamento", "institucional.html#pagamento"]
    ];

    const listaLinks = links.map(([texto, href, externo]) =>
        `<li><a href="${href}"${externo ? ' target="_blank" rel="noopener noreferrer"' : ""}>${texto}</a></li>`
    ).join("");

    const horarios = LOJA.horarios.map(([dia, hora]) => `<p>${dia}: ${hora}</p>`).join("");
    const endereco = LOJA.endereco.map((linha) => `<p>${linha}</p>`).join("");
    const telefoneLink = "tel:+55" + LOJA.telefone.replace(/\D/g, "");

    rodape.innerHTML = `
        <div class="rodape-ancora" id="contato"></div>

        <div class="rodape-conteudo">
            <div class="rodape-coluna">
                <h4>Institucional</h4>
                <ul>${listaLinks}</ul>
            </div>

            <div class="rodape-coluna">
                <h4>Horários</h4>
                ${horarios}
                <p><a href="${telefoneLink}">${LOJA.telefone}</a></p>
            </div>

            <div class="rodape-coluna">
                <h4>Onde estamos</h4>
                ${endereco}
                <p><a href="${LOJA.mapa}" target="_blank" rel="noopener noreferrer">Como chegar</a></p>
            </div>

            <div class="rodape-coluna">
                <h4>Siga-nos</h4>
                <div class="rodape-icones">
                    <a href="${LOJA.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.7"/></svg>
                    </a>
                    <a href="${urlWhatsapp("")}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6L3 21z"/><path d="M9.2 8.6c0 3.4 2.8 6.2 6.2 6.2l1-1.4-2-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-2z"/></svg>
                    </a>
                    <a href="${LOJA.mapa}" target="_blank" rel="noopener noreferrer" aria-label="Localização">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-10.5a6 6 0 1 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>
                    </a>
                </div>
                <a class="rodape-botao" href="${urlWhatsapp("Olá! Vim pelo site da La Bela Morena.")}" target="_blank" rel="noopener noreferrer">Fale conosco &gt;</a>
            </div>
        </div>

        <div class="rodape-base">
            <span>© ${new Date().getFullYear()} ${LOJA.nome}. Todos os direitos reservados.</span>
            <span>Pagamento por Pix, cartão ou dinheiro</span>
        </div>
    `;
})();

/* ---------- LOCALIZAÇÃO: endereço + mapa num bloco só ---------- */
/* Usa o mapa e a logo que já estão no index.html e completa com os dados da loja (LOJA). */
(function montarLocalizacao() {
    const bloco = document.querySelector("#localizacao .localizacao");
    if (!bloco) return;

    const mapaAtual = bloco.querySelector("iframe");
    const logoAtual = bloco.querySelector(".endereco img");

    const icone = {
        local: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-10.5a6 6 0 1 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
        relogio: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
        telefone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>'
    };

    const horarios = LOJA.horarios.map(([dia, hora]) => `<li><span>${dia}</span><strong>${hora}</strong></li>`).join("");
    const telefoneLink = "tel:+55" + LOJA.telefone.replace(/\D/g, "");

    const info = document.createElement("div");
    info.className = "endereco";
    info.innerHTML = `
        ${logoAtual ? `<img class="endereco-logo" src="${logoAtual.getAttribute("src")}" alt="${LOJA.nome}">` : ""}
        <h3>${LOJA.nome}</h3>

        <div class="endereco-linha">
            ${icone.local}
            <div>${LOJA.endereco.map((linha) => `<p>${linha}</p>`).join("")}</div>
        </div>

        <div class="endereco-linha">
            ${icone.relogio}
            <ul class="endereco-horarios">${horarios}</ul>
        </div>

        <div class="endereco-linha">
            ${icone.telefone}
            <div><p><a href="${telefoneLink}">${LOJA.telefone}</a></p></div>
        </div>

        <div class="endereco-botoes">
            <a class="btn-comprar" href="${LOJA.mapa}" target="_blank" rel="noopener noreferrer">COMO CHEGAR</a>
            <a class="btn-contorno" href="${urlWhatsapp("Olá! Vim pelo site da La Bela Morena.")}" target="_blank" rel="noopener noreferrer">CHAMAR NO WHATSAPP</a>
        </div>
    `;

    const mapa = document.createElement("div");
    mapa.className = "mapa";
    if (mapaAtual) mapa.appendChild(mapaAtual);

    bloco.innerHTML = "";
    bloco.append(info, mapa);
})();

/* links de WhatsApp espalhados pelas páginas passam a usar o número da loja */
document.querySelectorAll('a[href="https://wa.me"]').forEach((link) => {
    link.href = urlWhatsapp(link.classList.contains("whatsapp-float") ? "Olá! Vim pelo site da La Bela Morena." : "");
});
document.querySelectorAll("a[data-whatsapp]").forEach((link) => {
    link.href = urlWhatsapp(link.dataset.whatsapp);
});
/* textos que mostram dados da loja: <span data-loja="endereco"></span> */
document.querySelectorAll("[data-loja]").forEach((el) => {
    const valor = LOJA[el.dataset.loja];
    if (valor !== undefined) el.textContent = Array.isArray(valor) ? valor.join(" - ") : valor;
});

/* ---------- PEÇAS DO CATÁLOGO (produtos.js) VIRAM CARDS ---------- */
/* - na página inicial: só as peças com destaque: true entram em "DESTAQUE LA BELA"
   - na página de categoria/pesquisa: todas as peças do catálogo entram (o filtro esconde o que não combina)
   Peças que já estão escritas no HTML não são repetidas. */
(function montarCards() {
    if (typeof CATALOGO === "undefined") return;

    const lista = document.querySelector(".produtos");
    if (!lista) return;

    const eCategoria = !!document.getElementById("titulo-categoria");
    const jaNaPagina = new Set(
        [...lista.querySelectorAll(".produto h3")].map((h) => h.textContent.trim())
    );

    CATALOGO.forEach((peca) => {
        if (jaNaPagina.has(peca.nome)) return;
        if (!eCategoria && !peca.destaque) return;

        const card = document.createElement("article");
        card.className = "produto";
        card.dataset.categoria = peca.categoria;
        card.innerHTML = `
            <div class="produto-foto">
                <img src="${peca.foto}" alt="${peca.nome}" loading="lazy">
                <button type="button" class="btn-favorito" aria-label="Favoritar">♡</button>
            </div>
            <h3>${peca.nome}</h3>
            <p class="preco">${peca.preco}</p>
            <button type="button" class="btn-carrinho">Adicionar carrinho</button>
            <a class="btn-comprar" href="produto.html?id=${encodeURIComponent(peca.id)}">Comprar</a>
        `;
        lista.appendChild(card);
    });
})();

/* ---------- MENU ---------- */
const menu = document.getElementById("menu");
let ultimoScroll = window.scrollY;

function atualizarMenu() {
    if (!menu) return;

    const atual = window.scrollY;
    const diferenca = atual - ultimoScroll;

    // no topo da página: sempre visível e transparente
    if (atual <= 50) {
        menu.classList.remove("rolou");
        menu.classList.remove("escondido");
        ultimoScroll = atual;
        return;
    }

    // ignora movimentos muito pequenos, para não ficar piscando
    if (Math.abs(diferenca) < 5) return;

    // não esconde a barra se o menu do celular estiver aberto
    if (menu.querySelector(".menu-links.aberto")) {
        ultimoScroll = atual;
        return;
    }

    if (diferenca > 0) {
        menu.classList.add("rolou");            // descendo: barra colorida aparece
        menu.classList.remove("escondido");
    } else {
        menu.classList.add("escondido");        // subindo: a barra inteira some
    }

    ultimoScroll = atual;
}

if (menu) {
    window.addEventListener("scroll", atualizarMenu);
    atualizarMenu();
}

/* ---------- Menu do celular (três barrinhas) ---------- */
const botaoMenu = document.getElementById("botao-menu");
const linksMenu = document.getElementById("menu-links");

function fecharMenu() {
    if (!linksMenu || !botaoMenu) return;
    linksMenu.classList.remove("aberto");
    botaoMenu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
}

if (botaoMenu && linksMenu) {
    botaoMenu.addEventListener("click", () => {
        const abriu = linksMenu.classList.toggle("aberto");
        botaoMenu.classList.toggle("aberto", abriu);
        botaoMenu.setAttribute("aria-expanded", abriu ? "true" : "false");
    });

    linksMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", fecharMenu);
    });
}

/* ---------- GERENCIAMENTO DE PERFIL E SESSÃO ---------- */
function obterUsuarioLogado() {
    try {
        return JSON.parse(localStorage.getItem("usuarioLogado")) || null;
    } catch {
        return null;
    }
}

function obterUsuariosCadastrados() {
    try {
        return JSON.parse(localStorage.getItem("usuariosCadastrados")) || [];
    } catch {
        return [];
    }
}

function salvarUsuarioLogado(usuario) {
    localStorage.setItem("usuarioLogado", JSON.stringify(usuario));

    const lista = obterUsuariosCadastrados();
    const indice = lista.findIndex((u) => u.email.toLowerCase() === usuario.email.toLowerCase());
    if (indice >= 0) {
        lista[indice] = usuario;
    } else {
        lista.push(usuario);
    }
    localStorage.setItem("usuariosCadastrados", JSON.stringify(lista));
}

function chavePerfil(base) {
    const usuario = obterUsuarioLogado();
    return usuario && usuario.email ? `${base}_${usuario.email.toLowerCase()}` : `${base}_visitante`;
}

/* =====================================================
   NUVEM (Supabase): contas, carrinho/favoritos e pedidos online
   O passo a passo para ligar está no arquivo supabase/LEIA-ME-PASSO-1.txt
   ===================================================== */
const SUPABASE_BIBLIOTECA = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.1/dist/umd/supabase.js";
const nuvemAtiva = !!(LOJA.supabase && LOJA.supabase.url && LOJA.supabase.chave);

let nuvemIniciando = true;   // vira false no fim do js.js: a 1ª montagem da página não conta como "mudança"
let nuvemAplicando = false;  // true enquanto o site copia dados do servidor para a tela
let nuvemPromessa = null;
let nuvemTemporizador = null;
let nuvemVersao = 0;

/* devolve o cliente do Supabase (ou null se não estiver configurado ou sem internet).
   A biblioteca só é baixada na 1ª vez que alguém precisa dela. */
function obterNuvem() {
    if (!nuvemAtiva) return Promise.resolve(null);
    if (nuvemPromessa) return nuvemPromessa;

    nuvemPromessa = new Promise((resolve) => {
        const criar = () => {
            try {
                resolve(window.supabase.createClient(LOJA.supabase.url, LOJA.supabase.chave));
            } catch {
                resolve(null);
            }
        };

        if (window.supabase && window.supabase.createClient) {
            criar();
            return;
        }

        const script = document.createElement("script");
        script.src = SUPABASE_BIBLIOTECA;
        script.onload = criar;
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
    });

    return nuvemPromessa;
}

async function nuvemSessao() {
    const cliente = await obterNuvem();
    if (!cliente) return { cliente: null, sessao: null, erro: true };
    const { data, error } = await cliente.auth.getSession();
    return { cliente, sessao: data ? data.session : null, erro: !!error };
}

/* compara duas listas sem depender da ordem das chaves */
function ordenarChaves(valor) {
    if (Array.isArray(valor)) return valor.map(ordenarChaves);
    if (valor && typeof valor === "object") {
        return Object.keys(valor).sort().reduce((novo, chave) => {
            novo[chave] = ordenarChaves(valor[chave]);
            return novo;
        }, {});
    }
    return valor;
}

function listasIguais(a, b) {
    return JSON.stringify(ordenarChaves(a)) === JSON.stringify(ordenarChaves(b));
}

function lerListaLocal(chave) {
    try {
        const lista = JSON.parse(localStorage.getItem(chave));
        return Array.isArray(lista) ? lista : [];
    } catch {
        return [];
    }
}

/* chamado quando o carrinho ou os favoritos mudam: guarda uma cópia na conta da cliente */
function nuvemAgendarEnvio() {
    if (!nuvemAtiva || nuvemIniciando || nuvemAplicando) return;
    if (!obterUsuarioLogado()) return;   // visitante: fica só no aparelho

    nuvemVersao++;
    localStorage.setItem("nuvem_pendente", "1");
    clearTimeout(nuvemTemporizador);
    nuvemTemporizador = setTimeout(nuvemEnviarListas, 500);
}

async function nuvemEnviarListas() {
    const { cliente, sessao } = await nuvemSessao();
    if (!cliente || !sessao) return false;

    const versao = nuvemVersao;
    const { error } = await cliente.from("dados_cliente").upsert({
        user_id: sessao.user.id,
        carrinho: carrinho,
        favoritos: favoritos,
        atualizado_em: new Date().toISOString()
    });
    if (error) return false;

    if (versao === nuvemVersao) localStorage.removeItem("nuvem_pendente");
    return true;
}

/* ao abrir qualquer página: confere a sessão e traz o carrinho/favoritos mais recentes da conta */
async function nuvemSincronizarAoAbrir() {
    if (!obterUsuarioLogado()) return;

    const { cliente, sessao, erro } = await nuvemSessao();
    if (!cliente || erro) return;   // sem internet: segue com o que está no aparelho

    if (!sessao) {                  // a sessão acabou: sai da conta neste aparelho
        localStorage.removeItem("usuarioLogado");
        window.location.reload();
        return;
    }

    if (localStorage.getItem("nuvem_pendente")) {
        await nuvemEnviarListas();
        return;
    }

    const { data, error } = await cliente
        .from("dados_cliente")
        .select("carrinho, favoritos")
        .eq("user_id", sessao.user.id)
        .maybeSingle();
    if (error) return;

    if (!data) {
        await nuvemEnviarListas();
        return;
    }
    if (localStorage.getItem("nuvem_pendente")) return;   // a cliente mexeu enquanto buscávamos
    if (listasIguais(data.carrinho, carrinho) && listasIguais(data.favoritos, favoritos)) return;

    nuvemAplicando = true;
    carrinho.splice(0, carrinho.length, ...data.carrinho);
    favoritos = data.favoritos;
    atualizarCarrinho();
    atualizarFavoritos();
    nuvemAplicando = false;
}

/* depois de entrar: guarda os dados da conta no aparelho e junta o que a pessoa tinha como visitante */
async function nuvemCarregarConta(user) {
    const cliente = await obterNuvem();
    if (!cliente) throw new Error("SEM_NUVEM");

    const { data: perfil } = await cliente.from("perfis").select("*").eq("id", user.id).maybeSingle();
    const p = perfil || {};
    const usuario = {
        id: user.id,
        email: user.email,
        nome: p.nome || "",
        numero: p.telefone || "",
        estado: p.estado || "",
        cidade: p.cidade || "",
        bairro: p.bairro || "",
        rua: p.rua || "",
        numero_casa: p.numero_casa || "",
        ponto_referencia: p.ponto_referencia || ""
    };
    localStorage.setItem("usuarioLogado", JSON.stringify(usuario));

    const { data: dados } = await cliente
        .from("dados_cliente")
        .select("carrinho, favoritos")
        .eq("user_id", user.id)
        .maybeSingle();

    const carrinhoConta = (dados && Array.isArray(dados.carrinho)) ? dados.carrinho : [];
    const favoritosConta = (dados && Array.isArray(dados.favoritos)) ? dados.favoritos : [];
    const carrinhoVisitante = lerListaLocal("carrinho_visitante");
    const favoritosVisitante = lerListaLocal("favoritos_visitante");

    carrinhoVisitante.forEach((item) => {
        const existente = carrinhoConta.find((i) => chaveDe(i) === chaveDe(item));
        if (existente) {
            existente.quantidade = (existente.quantidade || 1) + (item.quantidade || 1);
        } else {
            carrinhoConta.push(item);
        }
    });
    favoritosVisitante.forEach((item) => {
        if (!favoritosConta.some((f) => f.nome === item.nome)) favoritosConta.push(item);
    });

    const email = String(user.email).toLowerCase();
    localStorage.setItem(`carrinho_${email}`, JSON.stringify(carrinhoConta));
    localStorage.setItem(`favoritos_${email}`, JSON.stringify(favoritosConta));
    localStorage.removeItem("carrinho_visitante");
    localStorage.removeItem("favoritos_visitante");

    const misturou = carrinhoVisitante.length > 0 || favoritosVisitante.length > 0;
    if (misturou || !dados) {
        localStorage.setItem("nuvem_pendente", "1");   // será enviado assim que a próxima página abrir
    } else {
        localStorage.removeItem("nuvem_pendente");
    }

    return usuario;
}

async function nuvemEntrar(email, senha) {
    const cliente = await obterNuvem();
    if (!cliente) throw new Error("SEM_NUVEM");
    const { data, error } = await cliente.auth.signInWithPassword({ email, password: senha });
    if (error) throw error;
    await nuvemCarregarConta(data.user);
}

async function nuvemCadastrar(dados) {
    const cliente = await obterNuvem();
    if (!cliente) throw new Error("SEM_NUVEM");

    const { data, error } = await cliente.auth.signUp({
        email: dados.email.trim().toLowerCase(),
        password: dados.senha,
        options: {
            data: {
                nome: dados.nome.trim(),
                telefone: dados.numero,
                estado: dados.estado,
                cidade: dados.cidade,
                bairro: dados.bairro.trim(),
                rua: dados.rua.trim(),
                numero_casa: dados.numero_casa.trim(),
                ponto_referencia: (dados.ponto_referencia || "").trim()
            }
        }
    });
    if (error) throw error;

    // com "Confirm email" ligado no Supabase, a conta só entra depois que a pessoa confirma pelo e-mail
    if (!data.session) return { precisaConfirmar: true };

    await nuvemCarregarConta(data.user);
    return { precisaConfirmar: false };
}

async function nuvemEnviarRecuperacao(email) {
    const cliente = await obterNuvem();
    if (!cliente) throw new Error("SEM_NUVEM");
    const volta = window.location.href.split("#")[0].split("?")[0];
    const { error } = await cliente.auth.resetPasswordForEmail(email, { redirectTo: volta });
    if (error) throw error;
}

/* grava as mudanças do "Editar conta" (o e-mail é o login e não muda por aqui) */
async function nuvemSalvarPerfil(usuario, dados) {
    const cliente = await obterNuvem();
    if (!cliente) throw new Error("SEM_NUVEM");

    const { error } = await cliente.from("perfis").upsert({
        id: usuario.id,
        nome: dados.nome,
        telefone: dados.numero,
        estado: dados.estado,
        cidade: dados.cidade,
        bairro: dados.bairro,
        rua: dados.rua,
        numero_casa: dados.numero_casa,
        ponto_referencia: dados.ponto_referencia || "",
        atualizado_em: new Date().toISOString()
    });
    if (error) throw error;

    const atualizado = { ...usuario, ...dados, email: usuario.email, id: usuario.id };
    localStorage.setItem("usuarioLogado", JSON.stringify(atualizado));
}

async function nuvemSair() {
    clearTimeout(nuvemTemporizador);
    if (localStorage.getItem("nuvem_pendente")) await nuvemEnviarListas();

    const cliente = await obterNuvem();
    if (cliente) {
        try {
            await cliente.auth.signOut({ scope: "local" });   // sai só neste aparelho
        } catch {
            /* sem internet: a sessão local é apagada do mesmo jeito abaixo */
        }
    }

    const usuario = obterUsuarioLogado();
    if (usuario && usuario.email) {
        const email = usuario.email.toLowerCase();
        localStorage.removeItem(`carrinho_${email}`);     // os dados continuam salvos na conta
        localStorage.removeItem(`favoritos_${email}`);
    }
    localStorage.removeItem("usuarioLogado");
    localStorage.removeItem("nuvem_pendente");
}

/* quem já está logado carrega a biblioteca em todas as páginas; visitante só nas páginas que precisam */
if (nuvemAtiva) {
    const paginasQueUsam = /(produto|carrinho|login)\.html$/i.test(window.location.pathname);
    if (obterUsuarioLogado() || paginasQueUsam || document.body.classList.contains("pagina-login")) {
        obterNuvem();
    }
}

/* ---------- CARRINHO (persistente no perfil mesmo ao atualizar) ---------- */
const contador = document.getElementById("contador-carrinho");
let carrinho = JSON.parse(localStorage.getItem(chavePerfil("carrinho"))) || [];

/* "R$49,99" -> 49.99 */
function precoParaNumero(texto) {
    const n = parseFloat(String(texto || "").replace(/[^\d,]/g, "").replace(",", "."));
    return isNaN(n) ? 0 : n;
}

/* 49.99 -> "R$ 49,99" */
function formatarReais(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function totalDoCarrinho(lista) {
    return lista.reduce((soma, item) => soma + precoParaNumero(item.preco) * (item.quantidade || 1), 0);
}

/* identifica uma peça + cor + tamanho (mesma peça em cor/tamanho diferente = item diferente) */
function chaveDe(item) {
    return [item.nome, item.cor || "", item.tamanho || ""].join("|");
}

/* "Cor: Preto · Tam: M" */
function textoOpcoes(item) {
    const partes = [];
    if (item.cor) partes.push("Cor: " + item.cor);
    if (item.tamanho) partes.push("Tam: " + item.tamanho);
    return partes.join(" · ");
}

/* procura a peça no catálogo (produtos.js) pelo nome */
function acharProduto(nome) {
    if (typeof CATALOGO === "undefined") return null;
    return CATALOGO.find((p) => p.nome === String(nome).trim()) || null;
}

/* ---------- ESTATÍSTICAS ----------
   Avisa o banco que uma peça foi favoritada ou colocada no carrinho (aba
   "Estatísticas" do painel). Só vai o código da peça: nenhum dado pessoal.
   No máximo 1 aviso por peça, por tipo, por navegador, por dia.
   Se der qualquer problema, nada acontece: a loja nunca é afetada. */
function registrarEvento(produtoId, tipoEvento) {
    try {
        if (!nuvemAtiva || !produtoId) return;
        const hoje = new Date().toISOString().slice(0, 10);
        const chave = "evento_" + tipoEvento + "_" + produtoId;
        if (localStorage.getItem(chave) === hoje) return;
        localStorage.setItem(chave, hoje);
        obterNuvem()
            .then((cliente) => cliente && cliente.rpc("registrar_evento", { p_produto: String(produtoId), p_tipo: tipoEvento }))
            .catch(() => {});
    } catch {
        /* estatística nunca atrapalha a loja */
    }
}

function temOpcoes(produto) {
    return !!produto && ((produto.cores && produto.cores.length > 0) || (produto.tamanhos && produto.tamanhos.length > 0));
}

/* link para a página da peça, já com a cor e o tamanho salvos */
function linkProduto(item) {
    const produto = item.id ? { id: item.id } : acharProduto(item.nome);
    if (!produto) return null;
    const q = new URLSearchParams({ id: produto.id });
    if (item.cor) q.set("cor", item.cor);
    if (item.tamanho) q.set("tamanho", item.tamanho);
    return "produto.html?" + q.toString();
}

function adicionarAoCarrinho(item) {
    registrarEvento(item.id, "carrinho");
    const existente = carrinho.find((i) => chaveDe(i) === chaveDe(item));
    if (existente) {
        existente.quantidade = (existente.quantidade || 1) + (item.quantidade || 1);
    } else {
        carrinho.push({ ...item, quantidade: item.quantidade || 1 });
    }
    atualizarCarrinho();
}

function atualizarCarrinho() {
    localStorage.setItem(chavePerfil("carrinho"), JSON.stringify(carrinho));
    const totalItens = carrinho.reduce((soma, item) => soma + (item.quantidade || 1), 0);

    if (contador) {
        contador.textContent = totalItens;
        contador.classList.toggle("visivel", totalItens > 0);
    }

    desenharPainelCarrinho();
    nuvemAgendarEnvio();
}

/* dados de um card de produto */
function dadosDoCard(produto) {
    const nome = produto.querySelector("h3").textContent.trim();
    const preco = produto.querySelector(".preco").textContent.trim();
    const foto = produto.querySelector("img").getAttribute("src");
    const catalogo = acharProduto(nome);
    return { nome, preco, foto, catalogo, id: catalogo ? catalogo.id : "" };
}

/* clicar no card abre a página completa da peça */
document.querySelectorAll(".produto").forEach((produto) => {
    const { catalogo } = dadosDoCard(produto);
    if (!catalogo) return;

    produto.classList.add("clicavel");
    produto.addEventListener("click", (e) => {
        if (e.target.closest("button, a")) return;   // botões do card têm a própria função
        window.location.href = "produto.html?id=" + encodeURIComponent(catalogo.id);
    });
});

/* adicionar ao carrinho (se a peça tem cor/tamanho, a escolha é feita na página da peça) */
document.querySelectorAll(".btn-carrinho").forEach((botao) => {
    botao.addEventListener("click", () => {
        const produto = botao.closest(".produto");
        const dados = dadosDoCard(produto);

        if (temOpcoes(dados.catalogo)) {
            window.location.href = "produto.html?id=" + encodeURIComponent(dados.id);
            return;
        }

        adicionarAoCarrinho({ id: dados.id, nome: dados.nome, preco: dados.preco, foto: dados.foto, quantidade: 1 });

        const textoOriginal = "Adicionar carrinho";
        botao.textContent = "Adicionado ✓";
        setTimeout(() => { botao.textContent = textoOriginal; }, 1200);
    });
});

/* botão "Comprar" do card: compra só aquela peça (ou abre a página da peça para escolher cor/tamanho) */
document.querySelectorAll(".produto .btn-comprar").forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        const dados = dadosDoCard(link.closest(".produto"));

        if (temOpcoes(dados.catalogo)) {
            window.location.href = "produto.html?id=" + encodeURIComponent(dados.id);
            return;
        }

        registrarEvento(dados.id, "carrinho");
        sessionStorage.setItem("compraDireta", JSON.stringify([
            { id: dados.id, nome: dados.nome, preco: dados.preco, foto: dados.foto, quantidade: 1 }
        ]));
        window.location.href = "carrinho.html?direto=1";
    });
});

/* ---------- FILTRO DE CATEGORIA ---------- */
const tipo = new URLSearchParams(window.location.search).get("tipo");

const nomesCatergorias = {
    conjuntos: "CONJUNTOS",
    cropped: "CROPPED",
    blusas: "BLUSAS",
    calcas: "CALÇAS",
    vestidos: "VESTIDOS"
};

const tituloCategoria = document.getElementById("titulo-categoria");

if (tituloCategoria && tipo) {
    tituloCategoria.textContent = nomesCatergorias[tipo] || "PRODUTOS";

    document.querySelectorAll(".produto").forEach((produto) => {
        if (produto.dataset.categoria !== tipo) {
            produto.style.display = "none";
        }
    });
}

/* ---------- BOTÃO DO WHATSAPP (aparece depois da primeira tela) ---------- */
const botaoWpp = document.querySelector(".whatsapp-float");
const primeiraTela = document.querySelector(".hero");

function atualizarWpp() {
    if (!botaoWpp) return;
    const limite = primeiraTela ? primeiraTela.offsetHeight - 100 : -1;
    botaoWpp.classList.toggle("visivel", window.scrollY > limite);
}

if (botaoWpp) {
    window.addEventListener("scroll", atualizarWpp);
    atualizarWpp();
}

/* ---------- IMAGENS DA PRIMEIRA TELA (trocam sozinhas) ---------- */
const imagensHero = document.querySelectorAll(".hero-slides img");
const tituloHero = document.querySelector(".hero-titulo");
let imagemAtual = 0;

function atualizarTituloHero() {
    if (!tituloHero || !imagensHero[imagemAtual]) return;
    const esconder = imagensHero[imagemAtual].hasAttribute("data-sem-titulo");
    tituloHero.style.display = esconder ? "none" : "";
}

atualizarTituloHero();

if (imagensHero.length > 1) {
    setInterval(() => {
        imagensHero[imagemAtual].classList.remove("ativo");
        imagemAtual = (imagemAtual + 1) % imagensHero.length;
        imagensHero[imagemAtual].classList.add("ativo");
        atualizarTituloHero();
    }, 5000);
}

/* ---------- FAVORITOS (painel lateral persistente no perfil) ---------- */
const painelFavoritos = document.getElementById("painel-favoritos");
const painelFundo = document.getElementById("painel-fundo");
const listaFavoritos = document.getElementById("lista-favoritos");
const contadorFavoritos = document.getElementById("contador-favoritos");
const botaoFavoritos = document.getElementById("botao-favoritos");
const fecharFavoritosBtn = document.getElementById("fechar-favoritos");

let favoritos = JSON.parse(localStorage.getItem(chavePerfil("favoritos"))) || [];

function desenharFavoritos() {
    if (!listaFavoritos) return;
    listaFavoritos.innerHTML = "";

    if (favoritos.length === 0) {
        listaFavoritos.innerHTML = '<p class="painel-vazio">Você ainda não favoritou nenhuma peça.</p>';
    }

    favoritos.forEach((item) => {
        const linha = document.createElement("div");
        linha.className = "item-painel";

        const foto = document.createElement("img");
        foto.src = item.foto;
        foto.alt = item.nome;

        const info = document.createElement("div");
        info.className = "item-info";
        const nome = document.createElement("h3");
        nome.textContent = item.nome;
        const preco = document.createElement("p");
        preco.textContent = item.preco;
        info.append(nome, preco);

        const opcoes = textoOpcoes(item);
        if (opcoes) {
            const linhaOpcoes = document.createElement("p");
            linhaOpcoes.className = "item-opcoes";
            linhaOpcoes.textContent = opcoes;
            info.append(linhaOpcoes);
        }

        // clicar na foto ou no nome abre a peça com a cor e o tamanho salvos
        const destino = linkProduto(item);
        if (destino) {
            info.classList.add("clicavel");
            foto.classList.add("clicavel");
            const abrirPeca = () => { window.location.href = destino; };
            info.addEventListener("click", abrirPeca);
            foto.addEventListener("click", abrirPeca);
        }

        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "item-remover";
        remover.setAttribute("aria-label", "Remover dos favoritos");
        remover.textContent = "×";
        remover.addEventListener("click", () => removerFavorito(item.nome));

        linha.append(foto, info, remover);
        listaFavoritos.appendChild(linha);
    });

    if (contadorFavoritos) {
        contadorFavoritos.textContent = favoritos.length;
        contadorFavoritos.classList.toggle("visivel", favoritos.length > 0);
    }
}

function sincronizarCoracoes() {
    document.querySelectorAll(".produto").forEach((produto) => {
        const botao = produto.querySelector(".btn-favorito");
        if (!botao) return;

        const nome = produto.querySelector("h3").textContent.trim();
        const eFavorito = favoritos.some((f) => f.nome === nome);

        botao.classList.toggle("ativo", eFavorito);
        botao.textContent = eFavorito ? "♥" : "♡";
    });
}

function atualizarFavoritos() {
    localStorage.setItem(chavePerfil("favoritos"), JSON.stringify(favoritos));
    desenharFavoritos();
    sincronizarCoracoes();
    if (typeof window.aoMudarFavoritos === "function") window.aoMudarFavoritos();   // página da peça
    nuvemAgendarEnvio();
}

function removerFavorito(nome) {
    favoritos = favoritos.filter((f) => f.nome !== nome);
    atualizarFavoritos();
}

document.querySelectorAll(".btn-favorito").forEach((botao) => {
    botao.addEventListener("click", () => {
        const produto = botao.closest(".produto");
        const nome = produto.querySelector("h3").textContent.trim();
        const preco = produto.querySelector(".preco").textContent.trim();
        const foto = produto.querySelector("img").getAttribute("src");
        const catalogo = acharProduto(nome);

        const posicao = favoritos.findIndex((f) => f.nome === nome);

        if (posicao === -1) {
            favoritos.push({ id: catalogo ? catalogo.id : "", nome, preco, foto });
            registrarEvento(catalogo ? catalogo.id : "", "favorito");
        } else {
            favoritos.splice(posicao, 1);
        }

        atualizarFavoritos();
    });
});

function abrirFavoritos() {
    if (!painelFavoritos || !painelFundo) return;
    painelFavoritos.classList.add("aberto");
    painelFundo.classList.add("aberto");
    document.body.classList.add("sem-rolagem");
}

function fecharFavoritos() {
    if (!painelFavoritos || !painelFundo) return;
    painelFavoritos.classList.remove("aberto");
    painelFundo.classList.remove("aberto");
    document.body.classList.remove("sem-rolagem");
}

if (botaoFavoritos) botaoFavoritos.addEventListener("click", abrirFavoritos);
if (fecharFavoritosBtn) fecharFavoritosBtn.addEventListener("click", fecharFavoritos);
if (painelFundo) painelFundo.addEventListener("click", fecharFavoritos);

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        fecharFavoritos();
        fecharModalPerfil();
    }
});

atualizarFavoritos();

/* ---------- CARRINHO: painel lateral (abre ao clicar no ícone) ---------- */
const botaoCarrinho = document.querySelector('button[aria-label="Carrinho"]');
let painelCarrinho = null;
let listaCarrinho = null;
let totalCarrinhoEl = null;
let botaoComprarAgora = null;

function criarPainelCarrinho() {
    painelCarrinho = document.createElement("aside");
    painelCarrinho.className = "painel";
    painelCarrinho.id = "painel-carrinho";
    painelCarrinho.setAttribute("aria-label", "Carrinho");
    painelCarrinho.innerHTML = `
        <div class="painel-topo">
            <h2>Carrinho</h2>
            <button type="button" class="painel-fechar" id="fechar-carrinho" aria-label="Fechar">×</button>
        </div>
        <div class="painel-lista" id="lista-carrinho"></div>
        <div class="painel-rodape">
            <div class="painel-total"><span>Total</span><strong id="total-carrinho">R$ 0,00</strong></div>
            <button type="button" class="btn-comprar-agora" id="comprar-agora">Comprar agora</button>
        </div>
    `;
    document.body.appendChild(painelCarrinho);

    listaCarrinho = document.getElementById("lista-carrinho");
    totalCarrinhoEl = document.getElementById("total-carrinho");
    botaoComprarAgora = document.getElementById("comprar-agora");

    document.getElementById("fechar-carrinho").addEventListener("click", fecharCarrinho);

    botaoComprarAgora.addEventListener("click", () => {
        if (carrinho.length === 0) return;
        sessionStorage.removeItem("compraDireta");   // compra do carrinho inteiro
        window.location.href = "carrinho.html";
    });
}

function mudarQuantidade(chave, delta) {
    const item = carrinho.find((i) => chaveDe(i) === chave);
    if (!item) return;
    item.quantidade = (item.quantidade || 1) + delta;
    if (item.quantidade <= 0) {
        carrinho.splice(carrinho.indexOf(item), 1);
    }
    atualizarCarrinho();
}

function removerDoCarrinho(chave) {
    const posicao = carrinho.findIndex((i) => chaveDe(i) === chave);
    if (posicao >= 0) carrinho.splice(posicao, 1);
    atualizarCarrinho();
}

function desenharPainelCarrinho() {
    if (!listaCarrinho) return;
    listaCarrinho.innerHTML = "";

    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = '<p class="painel-vazio">Seu carrinho está vazio.</p>';
    }

    carrinho.forEach((item) => {
        const linha = document.createElement("div");
        linha.className = "item-painel";

        const foto = document.createElement("img");
        foto.src = item.foto;
        foto.alt = item.nome;

        const info = document.createElement("div");
        info.className = "item-info";
        const nome = document.createElement("h3");
        nome.textContent = item.nome;
        const preco = document.createElement("p");
        preco.textContent = item.preco;

        const qtd = document.createElement("div");
        qtd.className = "qtd";
        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "−";
        menos.setAttribute("aria-label", "Diminuir quantidade");
        menos.addEventListener("click", () => mudarQuantidade(chaveDe(item), -1));
        const numero = document.createElement("span");
        numero.textContent = item.quantidade || 1;
        const mais = document.createElement("button");
        mais.type = "button";
        mais.textContent = "+";
        mais.setAttribute("aria-label", "Aumentar quantidade");
        mais.addEventListener("click", () => mudarQuantidade(chaveDe(item), 1));
        qtd.append(menos, numero, mais);

        info.append(nome, preco);

        const opcoes = textoOpcoes(item);
        if (opcoes) {
            const linhaOpcoes = document.createElement("p");
            linhaOpcoes.className = "item-opcoes";
            linhaOpcoes.textContent = opcoes;
            info.append(linhaOpcoes);
        }

        info.append(qtd);

        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "item-remover";
        remover.setAttribute("aria-label", "Remover do carrinho");
        remover.textContent = "×";
        remover.addEventListener("click", () => removerDoCarrinho(chaveDe(item)));

        linha.append(foto, info, remover);
        listaCarrinho.appendChild(linha);
    });

    if (totalCarrinhoEl) totalCarrinhoEl.textContent = formatarReais(totalDoCarrinho(carrinho));
    if (botaoComprarAgora) botaoComprarAgora.disabled = carrinho.length === 0;
}

function abrirCarrinho() {
    if (!painelCarrinho || !painelFundo) return;
    fecharFavoritos();
    painelCarrinho.classList.add("aberto");
    painelFundo.classList.add("aberto");
    document.body.classList.add("sem-rolagem");
}

function fecharCarrinho() {
    if (!painelCarrinho || !painelFundo) return;
    painelCarrinho.classList.remove("aberto");
    painelFundo.classList.remove("aberto");
    document.body.classList.remove("sem-rolagem");
}

if (menu && painelFundo) {
    criarPainelCarrinho();
    if (botaoCarrinho) botaoCarrinho.addEventListener("click", abrirCarrinho);
    painelFundo.addEventListener("click", fecharCarrinho);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") fecharCarrinho();
    });
}

atualizarCarrinho();

/* ---------- PESQUISA ---------- */
const barraBusca = document.getElementById("busca");
const campoBusca = document.getElementById("campo-busca");
const botaoBusca = document.getElementById("botao-busca");
const fecharBuscaBtn = document.getElementById("fechar-busca");
const formBusca = document.getElementById("form-busca");

function abrirBusca() {
    if (!barraBusca || !painelFundo || !campoBusca) return;
    barraBusca.classList.add("aberto");
    painelFundo.classList.add("aberto");
    campoBusca.focus();
}

function fecharBusca() {
    if (!barraBusca || !painelFundo) return;
    barraBusca.classList.remove("aberto");
    painelFundo.classList.remove("aberto");
}

if (botaoBusca) botaoBusca.addEventListener("click", abrirBusca);
if (fecharBuscaBtn) fecharBuscaBtn.addEventListener("click", fecharBusca);
if (painelFundo) painelFundo.addEventListener("click", fecharBusca);

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharBusca();
});

if (formBusca && campoBusca) {
    formBusca.addEventListener("submit", (e) => {
        e.preventDefault();
        const texto = campoBusca.value.trim();
        if (texto === "") return;
        window.location.href = "categoria.html?busca=" + encodeURIComponent(texto);
    });
}

function limpar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const termoBusca = new URLSearchParams(window.location.search).get("busca");

if (tituloCategoria && termoBusca) {
    tituloCategoria.textContent = 'RESULTADOS PARA "' + termoBusca.toUpperCase() + '"';

    let encontrados = 0;

    document.querySelectorAll(".produto").forEach((produto) => {
        const nome = limpar(produto.querySelector("h3").textContent);

        if (nome.includes(limpar(termoBusca))) {
            encontrados++;
        } else {
            produto.style.display = "none";
        }
    });

    if (encontrados === 0) {
        const aviso = document.createElement("p");
        aviso.className = "sem-resultado";
        aviso.textContent = "Nenhum produto encontrado.";
        const listaProdutos = document.querySelector(".produtos");
        if (listaProdutos) listaProdutos.after(aviso);
    }
}

/* ---------- TELA FLUTUANTE DO PERFIL (QUANDO LOGADO) ---------- */
/* evita que um texto digitado vire código dentro do modal */
function escaparHtml(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, (c) => (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
}

function criarOuAbrirModalPerfil(usuario) {
    let overlay = document.getElementById("perfil-overlay");

    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "perfil-overlay";
        overlay.className = "perfil-overlay";
        document.body.appendChild(overlay);

        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) fecharModalPerfil();
        });
    }

    const totalFav = favoritos.length;
    const totalCar = carrinho.reduce((acc, item) => acc + (item.quantidade || 1), 0);
    const enderecoTexto = `${usuario.rua || ""}, Nº ${usuario.numero_casa || ""} - ${usuario.bairro || ""}, ${usuario.cidade || ""}/${usuario.estado || ""}${usuario.ponto_referencia ? ` (${usuario.ponto_referencia})` : ""}`;

    overlay.innerHTML = `
        <div class="perfil-modal" role="dialog" aria-modal="true" aria-label="Meus dados">
            <button type="button" class="perfil-fechar" aria-label="Fechar perfil">×</button>
            <div class="perfil-topo">
                <span>Minha Conta</span>
                <h2>${escaparHtml(usuario.nome || "Cliente")}</h2>
            </div>
            <div class="perfil-dados">
                <div class="perfil-linha">
                    <strong>E-mail</strong>
                    <p>${escaparHtml(usuario.email || "-")}</p>
                </div>
                <div class="perfil-linha">
                    <strong>Telefone</strong>
                    <p>${escaparHtml(usuario.numero || "-")}</p>
                </div>
                <div class="perfil-linha">
                    <strong>Endereço de entrega</strong>
                    <p>${escaparHtml(enderecoTexto)}</p>
                </div>
            </div>
            <div class="perfil-resumo-itens">
                <div class="perfil-badge">♥ ${totalFav} favorito(s)</div>
                <div class="perfil-badge">🛍️ ${totalCar} no carrinho</div>
            </div>
            <button type="button" class="perfil-editar">Editar conta</button>
            <button type="button" class="perfil-sair">Sair da conta</button>
        </div>
    `;

    overlay.querySelector(".perfil-fechar").addEventListener("click", fecharModalPerfil);
    overlay.querySelector(".perfil-editar").addEventListener("click", () => mostrarFormularioPerfil(usuario));
    overlay.querySelector(".perfil-sair").addEventListener("click", async () => {
        const botaoSair = overlay.querySelector(".perfil-sair");
        botaoSair.disabled = true;
        botaoSair.textContent = "Saindo...";

        if (nuvemAtiva) {
            await nuvemSair();
        } else {
            localStorage.removeItem("usuarioLogado");
        }
        fecharModalPerfil();
        window.location.reload();
    });

    overlay.classList.add("aberto");
    document.body.classList.add("sem-rolagem");
}

/* ---------- EDITAR A CONTA (dentro do mesmo modal do perfil) ---------- */
async function carregarEstadosPerfil(select, atual) {
    try {
        const res = await fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome");
        const estados = await res.json();
        select.innerHTML = '<option value="">Estado</option>';
        estados.forEach((uf) => {
            const option = document.createElement("option");
            option.value = uf.sigla;
            option.textContent = `${uf.nome} (${uf.sigla})`;
            select.appendChild(option);
        });
        select.value = atual || "";
    } catch {
        /* sem internet: continua só com o estado que já estava salvo */
    }
}

async function carregarCidadesPerfil(select, uf, atual) {
    if (!uf) {
        select.innerHTML = '<option value="">Cidade</option>';
        select.disabled = true;
        return;
    }
    try {
        const res = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`);
        const cidades = await res.json();
        select.innerHTML = '<option value="">Cidade</option>';
        cidades.forEach((cidade) => {
            const option = document.createElement("option");
            option.value = cidade.nome;
            option.textContent = cidade.nome;
            select.appendChild(option);
        });
        select.disabled = false;
        select.value = atual || "";
    } catch {
        /* sem internet: continua só com a cidade que já estava salva */
    }
}

function opcaoUnica(select, valor, rotulo) {
    select.innerHTML = '<option value="">' + rotulo + "</option>";
    if (valor) {
        const option = document.createElement("option");
        option.value = valor;
        option.textContent = valor;
        select.appendChild(option);
        select.value = valor;
    }
}

/* grava os novos dados; se o e-mail mudou, leva junto o carrinho e os favoritos da conta */
function salvarEdicaoConta(emailAntigo, dados) {
    const antigo = emailAntigo.toLowerCase();
    const novo = dados.email.toLowerCase();

    const lista = obterUsuariosCadastrados();
    const posicao = lista.findIndex((u) => u.email.toLowerCase() === antigo);
    if (posicao >= 0) {
        lista[posicao] = dados;
    } else {
        lista.push(dados);
    }
    localStorage.setItem("usuariosCadastrados", JSON.stringify(lista));
    localStorage.setItem("usuarioLogado", JSON.stringify(dados));

    if (antigo !== novo) {
        ["carrinho", "favoritos"].forEach((base) => {
            const chaveAntiga = `${base}_${antigo}`;
            const valor = localStorage.getItem(chaveAntiga);
            if (valor !== null) {
                localStorage.setItem(`${base}_${novo}`, valor);
                localStorage.removeItem(chaveAntiga);
            }
        });
    }
}

function mostrarFormularioPerfil(usuario) {
    const overlay = document.getElementById("perfil-overlay");
    if (!overlay) return;

    overlay.innerHTML = `
        <div class="perfil-modal perfil-modal-edicao" role="dialog" aria-modal="true" aria-label="Editar conta">
            <button type="button" class="perfil-fechar" aria-label="Fechar">×</button>
            <div class="perfil-topo">
                <span>Minha Conta</span>
                <h2>Editar dados</h2>
            </div>

            <form class="perfil-form" novalidate>
                <label>Nome
                    <input type="text" name="nome" autocomplete="name">
                </label>
                <label>E-mail
                    <input type="email" name="email" autocomplete="email">
                </label>
                <label>Telefone
                    <input type="tel" name="numero" maxlength="15" autocomplete="tel" placeholder="(00) 00000-0000">
                </label>
                <div class="perfil-form-duas">
                    <label>Estado
                        <select name="estado"></select>
                    </label>
                    <label>Cidade
                        <select name="cidade"></select>
                    </label>
                </div>
                <label>Bairro
                    <input type="text" name="bairro">
                </label>
                <label>Rua
                    <input type="text" name="rua">
                </label>
                <div class="perfil-form-duas">
                    <label>Nº
                        <input type="text" name="numero_casa">
                    </label>
                    <label>Ponto de referência (opcional)
                        <input type="text" name="ponto_referencia">
                    </label>
                </div>

                <p class="perfil-form-aviso">O e-mail e o telefone são usados para entrar na conta. Se você mudar um deles, use os novos dados no próximo acesso.</p>
                <p class="perfil-form-erro" aria-live="polite"></p>

                <div class="perfil-form-botoes">
                    <button type="submit" class="perfil-salvar">Salvar alterações</button>
                    <button type="button" class="perfil-cancelar">Cancelar</button>
                </div>
            </form>
        </div>
    `;

    const form = overlay.querySelector(".perfil-form");
    const erro = overlay.querySelector(".perfil-form-erro");
    const selectEstadoPerfil = form.elements.estado;
    const selectCidadePerfil = form.elements.cidade;

    // preenche com o que já está salvo (por JS, para aceitar qualquer texto)
    ["nome", "email", "numero", "bairro", "rua", "numero_casa", "ponto_referencia"].forEach((campo) => {
        form.elements[campo].value = usuario[campo] || "";
    });
    opcaoUnica(selectEstadoPerfil, usuario.estado, "Estado");
    opcaoUnica(selectCidadePerfil, usuario.cidade, "Cidade");
    carregarEstadosPerfil(selectEstadoPerfil, usuario.estado);
    carregarCidadesPerfil(selectCidadePerfil, usuario.estado, usuario.cidade);

    form.elements.numero.addEventListener("input", () => {
        form.elements.numero.value = formatarTelefone(form.elements.numero.value);
    });

    // com conta online, o e-mail é o login e não é trocado por aqui
    if (nuvemAtiva) {
        form.elements.email.readOnly = true;
        form.elements.email.classList.add("campo-travado");
        overlay.querySelector(".perfil-form-aviso").textContent =
            "O e-mail é o seu login e não pode ser alterado por aqui. Se precisar trocar, fale com a loja.";
    }

    selectEstadoPerfil.addEventListener("change", () => {
        selectEstadoPerfil.classList.remove("campo-erro");
        opcaoUnica(selectCidadePerfil, "", "Carregando cidades...");
        carregarCidadesPerfil(selectCidadePerfil, selectEstadoPerfil.value, "");
    });

    form.querySelectorAll("input, select").forEach((campo) => {
        const limpar = () => { campo.classList.remove("campo-erro"); erro.textContent = ""; };
        campo.addEventListener("input", limpar);
        campo.addEventListener("change", limpar);
    });

    overlay.querySelector(".perfil-fechar").addEventListener("click", fecharModalPerfil);
    overlay.querySelector(".perfil-cancelar").addEventListener("click", () => {
        criarOuAbrirModalPerfil(obterUsuarioLogado());
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const dados = { ...usuario };
        ["nome", "email", "numero", "estado", "cidade", "bairro", "rua", "numero_casa", "ponto_referencia"].forEach((campo) => {
            dados[campo] = form.elements[campo].value.trim();
        });

        const problema = (campo, mensagem) => {
            form.elements[campo].classList.add("campo-erro");
            form.elements[campo].focus();
            erro.textContent = mensagem;
        };

        const obrigatorios = ["nome", "email", "numero", "estado", "cidade", "bairro", "rua", "numero_casa"];
        const vazio = obrigatorios.find((campo) => !dados[campo]);
        if (vazio) {
            problema(vazio, "Preencha todos os campos (o ponto de referência é opcional).");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
            problema("email", "Digite um e-mail válido.");
            return;
        }
        if (dados.numero.replace(/\D/g, "").length < 10) {
            problema("numero", "Digite um telefone válido com DDD.");
            return;
        }

        const emailNovo = dados.email.toLowerCase();
        const emailEmUso = obterUsuariosCadastrados().some(
            (u) => u.email.toLowerCase() === emailNovo && u.email.toLowerCase() !== usuario.email.toLowerCase()
        );
        if (emailEmUso) {
            problema("email", "Já existe uma conta com esse e-mail.");
            return;
        }

        if (nuvemAtiva) {
            const botaoSalvar = form.querySelector(".perfil-salvar");
            botaoSalvar.disabled = true;
            botaoSalvar.textContent = "Salvando...";
            try {
                await nuvemSalvarPerfil(usuario, dados);
            } catch {
                erro.textContent = "Não foi possível salvar agora. Confira sua internet e tente de novo.";
                botaoSalvar.disabled = false;
                botaoSalvar.textContent = "Salvar alterações";
                return;
            }
        } else {
            salvarEdicaoConta(usuario.email, dados);
        }

        // recarrega para todas as telas (carrinho, endereço...) usarem os dados novos
        sessionStorage.setItem("avisoConta", "Dados atualizados ✓");
        window.location.reload();
    });

    overlay.classList.add("aberto");
    document.body.classList.add("sem-rolagem");
    form.elements.nome.focus();
}

/* aviso rápido que aparece depois de salvar a conta */
(function mostrarAvisoPendente() {
    const mensagem = sessionStorage.getItem("avisoConta");
    if (!mensagem) return;
    sessionStorage.removeItem("avisoConta");

    const aviso = document.createElement("div");
    aviso.className = "aviso-flutuante";
    aviso.textContent = mensagem;
    document.body.appendChild(aviso);
    setTimeout(() => aviso.classList.add("sumindo"), 2600);
    setTimeout(() => aviso.remove(), 3200);
})();

function fecharModalPerfil() {
    const overlay = document.getElementById("perfil-overlay");
    if (!overlay) return;
    overlay.classList.remove("aberto");
    document.body.classList.remove("sem-rolagem");
}

/* ---------- BOTÃO MINHA CONTA E PÁGINA DE LOGIN ---------- */
const btnConta = document.querySelector('button[aria-label="Minha conta"]');

if (btnConta) {
    btnConta.addEventListener("click", () => {
        const usuarioLogado = obterUsuarioLogado();
        if (usuarioLogado) {
            criarOuAbrirModalPerfil(usuarioLogado);
        } else {
            window.location.href = "login.html";
        }
    });
}

const btnCriarConta = document.querySelector(".login-box .tela-inicial .criar");
const btnJaTenhoConta = document.querySelector(".login-box .tela-inicial .entrar");
const telaInicial = document.querySelector(".login-box .tela-inicial");
const formCadastro = document.querySelector(".login-box .form-cadastro");
const formEntrar = document.querySelector(".login-box .form-entrar");
const etapaDados = document.querySelector(".login-box .etapa-dados");
const etapaLocalizacao = document.querySelector(".login-box .etapa-localizacao");
const etapaConfirmacao = document.querySelector(".login-box .confirmacao-cadastro");
const resumoConfirmacao = document.querySelector(".login-box .confirmacao-resumo");
const btnIrLoja = document.querySelector(".login-box .btn-ir-loja");
const btnConfirmarDados = document.querySelector(".login-box .btn-confirmar-dados");
const btnVoltarLogin = document.querySelector(".login-box .voltar-login");
const btnVoltarLoginEntrar = document.querySelector(".login-box .voltar-login-entrar");
const btnVoltarDados = document.querySelector(".login-box .voltar-dados");
const msgErroCadastro = document.querySelector(".login-box .erro-cadastro");
const msgErroEntrar = document.querySelector(".login-box .erro-entrar");

const selectEstado = document.getElementById("estado-cadastro");
const selectCidade = document.getElementById("cidade-cadastro");
const inputNumero = document.querySelector('.login-box .form-cadastro input[name="numero"]');
const inputNumeroLogin = document.querySelector('.login-box .form-entrar input[name="numero_login"]');

function setVisibilidade(elemento, visivel, displayAtivo = "flex") {
    if (!elemento) return;
    elemento.hidden = !visivel;
    elemento.style.display = visivel ? displayAtivo : "none";
}

function limparErroCadastro() {
    if (msgErroCadastro) msgErroCadastro.textContent = "";
}

function formatarTelefone(valor) {
    const digitos = valor.replace(/\D/g, "").slice(0, 11);

    if (digitos.length === 0) return "";
    if (digitos.length <= 2) return `(${digitos}`;
    if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    if (digitos.length <= 10) {
        return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    }
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

if (inputNumero) {
    inputNumero.addEventListener("input", () => {
        inputNumero.value = formatarTelefone(inputNumero.value);
    });
}

if (inputNumeroLogin) {
    inputNumeroLogin.addEventListener("input", () => {
        inputNumeroLogin.value = formatarTelefone(inputNumeroLogin.value);
    });
}

function validarCampos(campos, mensagem) {
    let primeiroInvalido = null;

    campos.forEach((campo) => {
        const vazio = !campo.value || campo.value.trim() === "";
        campo.classList.toggle("campo-erro", vazio);
        if (vazio && !primeiroInvalido) {
            primeiroInvalido = campo;
        }
    });

    if (primeiroInvalido) {
        if (msgErroCadastro) msgErroCadastro.textContent = mensagem;
        primeiroInvalido.focus();
        return false;
    }

    limparErroCadastro();
    return true;
}

function resetarSelectCidade(placeholder = "Cidade", desabilitar = true) {
    if (!selectCidade) return;
    selectCidade.innerHTML = `<option value="">${placeholder}</option>`;
    selectCidade.disabled = desabilitar;
}

async function carregarEstadosCadastro() {
    if (!selectEstado) return;
    try {
        const res = await fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome");
        const estados = await res.json();

        estados.forEach((uf) => {
            const option = document.createElement("option");
            option.value = uf.sigla;
            option.textContent = `${uf.nome} (${uf.sigla})`;
            selectEstado.appendChild(option);
        });
    } catch {
        if (msgErroCadastro) {
            msgErroCadastro.textContent = "Não foi possível carregar os estados.";
        }
    }
}

async function carregarCidadesCadastro(uf) {
    resetarSelectCidade("Carregando cidades...", true);
    if (!uf) {
        resetarSelectCidade("Cidade", true);
        return;
    }

    try {
        const res = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`);
        const cidades = await res.json();

        resetarSelectCidade("Cidade", false);
        cidades.forEach((cidade) => {
            const option = document.createElement("option");
            option.value = cidade.nome;
            option.textContent = cidade.nome;
            selectCidade.appendChild(option);
        });
    } catch {
        resetarSelectCidade("Cidade", true);
        if (msgErroCadastro) {
            msgErroCadastro.textContent = "Erro ao carregar as cidades do estado.";
        }
    }
}

if (selectEstado) {
    carregarEstadosCadastro();
    selectEstado.addEventListener("change", () => {
        selectEstado.classList.remove("campo-erro");
        limparErroCadastro();
        carregarCidadesCadastro(selectEstado.value);
    });
}

if (selectCidade) {
    selectCidade.addEventListener("change", () => {
        selectCidade.classList.remove("campo-erro");
        limparErroCadastro();
    });
}

if (formCadastro) {
    const todosObrigatorios = Array.from(
        formCadastro.querySelectorAll("input, select")
    ).filter((campo) => campo.name !== "ponto_referencia");

    todosObrigatorios.forEach((campo) => {
        campo.addEventListener("input", () => {
            campo.classList.remove("campo-erro");
            limparErroCadastro();
        });
        campo.addEventListener("change", () => {
            campo.classList.remove("campo-erro");
            limparErroCadastro();
        });
    });
}

if (btnCriarConta && telaInicial && formCadastro && etapaDados && etapaLocalizacao) {
    btnCriarConta.addEventListener("click", () => {
        setVisibilidade(telaInicial, false);
        setVisibilidade(formEntrar, false);
        setVisibilidade(formCadastro, true, "flex");
        setVisibilidade(etapaDados, true, "flex");
        setVisibilidade(etapaLocalizacao, false);
        setVisibilidade(etapaConfirmacao, false);
        limparErroCadastro();
    });
}

if (btnJaTenhoConta && telaInicial && formEntrar) {
    btnJaTenhoConta.addEventListener("click", () => {
        setVisibilidade(telaInicial, false);
        setVisibilidade(formCadastro, false);
        setVisibilidade(formEntrar, true, "flex");
        if (msgErroEntrar) msgErroEntrar.textContent = "";
    });
}

if (btnConfirmarDados && etapaDados && etapaLocalizacao) {
    btnConfirmarDados.addEventListener("click", (e) => {
        e.preventDefault();
        const camposEtapa1 = Array.from(etapaDados.querySelectorAll("input, select"));
        const ok = validarCampos(camposEtapa1, "Preencha nome, e-mail, número e senha.");
        if (!ok) return;

        if (inputNumero && inputNumero.value.replace(/\D/g, "").length < 10) {
            inputNumero.classList.add("campo-erro");
            if (msgErroCadastro) msgErroCadastro.textContent = "Digite um número válido com DDD.";
            inputNumero.focus();
            return;
        }

        const problemaLogin = validarEmailESenhaCadastro();
        if (problemaLogin) {
            formCadastro.elements[problemaLogin.campo].classList.add("campo-erro");
            if (msgErroCadastro) msgErroCadastro.textContent = problemaLogin.mensagem;
            formCadastro.elements[problemaLogin.campo].focus();
            return;
        }

        setVisibilidade(etapaDados, false);
        setVisibilidade(etapaLocalizacao, true, "flex");
    });
}

if (btnVoltarDados && etapaDados && etapaLocalizacao) {
    btnVoltarDados.addEventListener("click", () => {
        setVisibilidade(etapaLocalizacao, false);
        setVisibilidade(etapaDados, true, "flex");
        limparErroCadastro();
    });
}

if (btnVoltarLogin && telaInicial && formCadastro) {
    btnVoltarLogin.addEventListener("click", () => {
        setVisibilidade(formCadastro, false);
        setVisibilidade(telaInicial, true, "flex");
        limparErroCadastro();
    });
}

if (btnVoltarLoginEntrar && telaInicial && formEntrar) {
    btnVoltarLoginEntrar.addEventListener("click", () => {
        setVisibilidade(formEntrar, false);
        setVisibilidade(telaInicial, true, "flex");
        if (msgErroEntrar) msgErroEntrar.textContent = "";
    });
}

/* se o cliente veio do carrinho (login.html?voltar=carrinho), volta para lá depois de entrar */
const destinoAposLogin = new URLSearchParams(window.location.search).get("voltar") === "carrinho"
    ? "carrinho.html"
    : "index.html";

/* o que foi colocado no carrinho antes de entrar passa para o carrinho da conta */
function juntarCarrinhoVisitante() {
    const doVisitante = JSON.parse(localStorage.getItem("carrinho_visitante")) || [];
    if (doVisitante.length === 0) return;

    const daConta = JSON.parse(localStorage.getItem(chavePerfil("carrinho"))) || [];
    doVisitante.forEach((item) => {
        const existente = daConta.find((i) => chaveDe(i) === chaveDe(item));
        if (existente) {
            existente.quantidade = (existente.quantidade || 1) + (item.quantidade || 1);
        } else {
            daConta.push(item);
        }
    });
    localStorage.setItem(chavePerfil("carrinho"), JSON.stringify(daConta));
    localStorage.removeItem("carrinho_visitante");
}

if (btnIrLoja) {
    btnIrLoja.addEventListener("click", () => {
        window.location.href = destinoAposLogin;
    });
}

/* =====================================================
   ENTRAR, CADASTRAR E RECUPERAR A SENHA (conta online)
   ===================================================== */
const formNovaSenha = document.querySelector(".login-box .form-nova-senha");
const msgErroNovaSenha = document.querySelector(".login-box .erro-nova-senha");
const btnEsqueci = document.querySelector(".login-box .link-esqueci");
const veioDeRecuperacao = window.location.hash.includes("type=recovery");   // clicou no link do e-mail

const AVISO_SEM_NUVEM = "O login ainda não está disponível. Falta ligar o Supabase (veja o LEIA-ME-PASSO-1).";

function bloquearBotao(botao, textoOcupado) {
    if (!botao) return () => {};
    const original = botao.textContent;
    botao.disabled = true;
    botao.textContent = textoOcupado;
    return () => {
        botao.disabled = false;
        botao.textContent = original;
    };
}

function mostrarMensagemEntrar(texto, ok = false) {
    if (!msgErroEntrar) return;
    msgErroEntrar.textContent = texto;
    msgErroEntrar.classList.toggle("ok", ok);
}

/* traduz os erros do Supabase para uma frase que a cliente entende */
function mensagemErroAuth(erro) {
    const texto = `${(erro && erro.code) || ""} ${(erro && erro.message) || ""}`.toLowerCase();

    if (!navigator.onLine || texto.includes("failed to fetch") || texto.includes("network") || texto.includes("sem_nuvem")) {
        return "Não foi possível conectar. Verifique sua internet e tente de novo.";
    }
    if (texto.includes("invalid_credentials") || texto.includes("invalid login")) {
        return "E-mail ou senha incorretos.";
    }
    if (texto.includes("email_not_confirmed") || texto.includes("not confirmed")) {
        return "Confirme seu e-mail antes de entrar (veja a caixa de entrada e o spam).";
    }
    if (texto.includes("user_already_exists") || texto.includes("already registered")) {
        return 'Já existe uma conta com esse e-mail. Use "Já tenho conta".';
    }
    if (texto.includes("same_password")) {
        return "A nova senha precisa ser diferente da anterior.";
    }
    if (texto.includes("weak_password") || texto.includes("at least 6")) {
        return "A senha precisa ter pelo menos 6 caracteres.";
    }
    if (texto.includes("rate_limit") || texto.includes("rate limit")) {
        return "Muitas tentativas seguidas. Aguarde um pouco e tente de novo.";
    }
    if (texto.includes("link_expirado")) {
        return 'Esse link expirou. Peça um novo em "Esqueci minha senha".';
    }
    return "Não foi possível concluir agora. Tente novamente em instantes.";
}

function validarEmailESenhaCadastro() {
    const email = formCadastro.elements.email.value.trim();
    const senha = formCadastro.elements.senha.value;
    const senha2 = formCadastro.elements.senha2.value;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { campo: "email", mensagem: "Digite um e-mail válido." };
    }
    if (senha.length < 6) {
        return { campo: "senha", mensagem: "A senha precisa ter pelo menos 6 caracteres." };
    }
    if (senha !== senha2) {
        return { campo: "senha2", mensagem: "As duas senhas precisam ser iguais." };
    }
    return null;
}

/* ---------- entrar ---------- */
if (formEntrar) {
    formEntrar.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = formEntrar.email_login.value.trim().toLowerCase();
        const senha = formEntrar.senha_login.value;

        if (!email || !senha) {
            mostrarMensagemEntrar("Digite seu e-mail e sua senha.");
            return;
        }
        if (!nuvemAtiva) {
            mostrarMensagemEntrar(AVISO_SEM_NUVEM);
            return;
        }

        mostrarMensagemEntrar("");
        const liberar = bloquearBotao(formEntrar.querySelector('button[type="submit"]'), "Entrando...");
        try {
            await nuvemEntrar(email, senha);
            window.location.href = destinoAposLogin;
        } catch (erro) {
            mostrarMensagemEntrar(mensagemErroAuth(erro));
            liberar();
        }
    });
}

/* ---------- esqueci minha senha ---------- */
if (btnEsqueci && formEntrar) {
    btnEsqueci.addEventListener("click", async () => {
        const email = formEntrar.email_login.value.trim().toLowerCase();

        if (!email) {
            mostrarMensagemEntrar('Digite seu e-mail acima e clique de novo em "Esqueci minha senha".');
            formEntrar.email_login.focus();
            return;
        }
        if (!nuvemAtiva) {
            mostrarMensagemEntrar(AVISO_SEM_NUVEM);
            return;
        }

        const liberar = bloquearBotao(btnEsqueci, "Enviando...");
        try {
            await nuvemEnviarRecuperacao(email);
            mostrarMensagemEntrar("Se esse e-mail tiver uma conta, enviamos um link para criar uma nova senha. Olhe também o spam.", true);
        } catch (erro) {
            mostrarMensagemEntrar(mensagemErroAuth(erro));
        }
        liberar();
    });
}

/* ---------- nova senha (a cliente chegou pelo link do e-mail) ---------- */
function mostrarTelaNovaSenha() {
    if (!formNovaSenha) return;
    setVisibilidade(telaInicial, false);
    setVisibilidade(formCadastro, false);
    setVisibilidade(formEntrar, false);
    setVisibilidade(formNovaSenha, true, "flex");
}

if (formNovaSenha && nuvemAtiva) {
    if (veioDeRecuperacao) mostrarTelaNovaSenha();

    obterNuvem().then((cliente) => {
        if (!cliente) return;
        cliente.auth.onAuthStateChange((evento) => {
            if (evento === "PASSWORD_RECOVERY") mostrarTelaNovaSenha();
        });
    });

    formNovaSenha.addEventListener("submit", async (e) => {
        e.preventDefault();

        const senha = formNovaSenha.nova_senha.value;
        const senha2 = formNovaSenha.nova_senha2.value;
        const mostrarErro = (texto) => { if (msgErroNovaSenha) msgErroNovaSenha.textContent = texto; };

        if (senha.length < 6) { mostrarErro("A senha precisa ter pelo menos 6 caracteres."); return; }
        if (senha !== senha2) { mostrarErro("As duas senhas precisam ser iguais."); return; }

        mostrarErro("");
        const liberar = bloquearBotao(formNovaSenha.querySelector('button[type="submit"]'), "Salvando...");
        try {
            const cliente = await obterNuvem();
            if (!cliente) throw new Error("SEM_NUVEM");

            const { data } = await cliente.auth.getSession();
            if (!data || !data.session) throw new Error("LINK_EXPIRADO");

            const { error } = await cliente.auth.updateUser({ password: senha });
            if (error) throw error;

            await nuvemCarregarConta(data.session.user);
            window.location.href = destinoAposLogin;
        } catch (erro) {
            mostrarErro(mensagemErroAuth(erro));
            liberar();
        }
    });
}

/* ---------- criar conta ---------- */
if (formCadastro && etapaLocalizacao) {
    formCadastro.addEventListener("submit", async (e) => {
        e.preventDefault();

        const voltarParaDados = () => {
            setVisibilidade(etapaLocalizacao, false);
            setVisibilidade(etapaConfirmacao, false);
            setVisibilidade(etapaDados, true, "flex");
        };

        const camposEtapa1 = etapaDados ? Array.from(etapaDados.querySelectorAll("input, select")) : [];
        if (!validarCampos(camposEtapa1, "Preencha nome, e-mail, número e senha.")) {
            voltarParaDados();
            return;
        }

        const problemaLogin = validarEmailESenhaCadastro();
        if (problemaLogin) {
            voltarParaDados();
            formCadastro.elements[problemaLogin.campo].classList.add("campo-erro");
            if (msgErroCadastro) msgErroCadastro.textContent = problemaLogin.mensagem;
            formCadastro.elements[problemaLogin.campo].focus();
            return;
        }

        const camposEtapa2 = Array.from(
            etapaLocalizacao.querySelectorAll("input, select")
        ).filter((campo) => campo.name !== "ponto_referencia");

        const ok = validarCampos(
            camposEtapa2,
            "Preencha todos os campos obrigatórios (ponto de referência é opcional)."
        );
        if (!ok) return;

        if (!nuvemAtiva) {
            if (msgErroCadastro) msgErroCadastro.textContent = AVISO_SEM_NUVEM;
            return;
        }

        const dados = Object.fromEntries(new FormData(formCadastro));
        const liberar = bloquearBotao(etapaLocalizacao.querySelector('button[type="submit"]'), "Criando conta...");

        try {
            const resultado = await nuvemCadastrar(dados);

            setVisibilidade(etapaDados, false);
            setVisibilidade(etapaLocalizacao, false);
            setVisibilidade(etapaConfirmacao, true, "flex");

            const titulo = etapaConfirmacao ? etapaConfirmacao.querySelector(".confirmacao-titulo") : null;
            if (resultado.precisaConfirmar) {
                if (titulo) titulo.textContent = "Falta só confirmar seu e-mail";
                if (resumoConfirmacao) {
                    resumoConfirmacao.textContent = `Enviamos um link para ${dados.email}. Depois de confirmar, é só entrar com seu e-mail e senha.`;
                }
                if (btnIrLoja) btnIrLoja.style.display = "none";
            } else if (resumoConfirmacao) {
                resumoConfirmacao.textContent = `${dados.nome} — ${dados.cidade}/${dados.estado}`;
            }
        } catch (erro) {
            if (msgErroCadastro) msgErroCadastro.textContent = mensagemErroAuth(erro);
            liberar();
        }
    });
}

/* =====================================================
   PEÇAS OCULTAS PELA DONA (painel admin.html)
   A lista vem do Supabase. Se não der para consultar (sem internet, Supabase
   desligado), nenhuma peça é escondida: a loja continua funcionando.
   ===================================================== */
let pecasOcultasPromessa = null;

/* devolve [{id, nome}, ...] das peças ocultas (lista vazia se algo falhar) */
function carregarPecasOcultas() {
    if (pecasOcultasPromessa) return pecasOcultasPromessa;
    pecasOcultasPromessa = (async () => {
        try {
            const cliente = await obterNuvem();
            if (!cliente) return [];
            const { data, error } = await cliente.rpc("pecas_ocultas");
            return !error && Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    })();
    return pecasOcultasPromessa;
}

(function esconderPecasOcultas() {
    if (!nuvemAtiva || document.body.classList.contains("pagina-login")) return;
    if (!document.querySelector(".produto")) return;

    carregarPecasOcultas().then((ocultas) => {
        if (!ocultas.length) return;
        const nomes = new Set(ocultas.map((p) => p.nome));

        document.querySelectorAll(".produto").forEach((card) => {
            const titulo = card.querySelector("h3");
            if (titulo && nomes.has(titulo.textContent.trim())) card.classList.add("oculto-loja");
        });

        // página de categoria/pesquisa que ficou sem nenhuma peça visível
        const lista = document.querySelector(".produtos");
        if (document.getElementById("titulo-categoria") && lista && !document.querySelector(".sem-resultado")) {
            const algumaVisivel = [...document.querySelectorAll(".produto")].some((c) => getComputedStyle(c).display !== "none");
            if (!algumaVisivel) {
                const aviso = document.createElement("p");
                aviso.className = "sem-resultado";
                aviso.textContent = "Nenhum produto encontrado.";
                lista.after(aviso);
            }
        }
    });
})();

/* =====================================================
   FIM DO ARQUIVO: começa a sincronizar com a conta
   ===================================================== */
nuvemIniciando = false;
if (nuvemAtiva && !document.body.classList.contains("pagina-login")) {
    nuvemSincronizarAoAbrir();
}
