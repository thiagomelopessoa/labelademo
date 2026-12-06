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

/* ---------- CARRINHO (persistente no perfil mesmo ao atualizar) ---------- */
const contador = document.getElementById("contador-carrinho");
let carrinho = JSON.parse(localStorage.getItem(chavePerfil("carrinho"))) || [];

function atualizarCarrinho() {
    localStorage.setItem(chavePerfil("carrinho"), JSON.stringify(carrinho));
    const totalItens = carrinho.reduce((soma, item) => soma + (item.quantidade || 1), 0);

    if (contador) {
        contador.textContent = totalItens;
        contador.classList.toggle("visivel", totalItens > 0);
    }
}

document.querySelectorAll(".btn-carrinho").forEach((botao) => {
    botao.addEventListener("click", () => {
        const produto = botao.closest(".produto");
        const nome = produto ? produto.querySelector("h3")?.textContent.trim() : "Peça";
        const preco = produto ? produto.querySelector(".preco")?.textContent.trim() : "";
        const foto = produto ? produto.querySelector("img")?.getAttribute("src") : "";

        const existente = carrinho.find((item) => item.nome === nome);
        if (existente) {
            existente.quantidade = (existente.quantidade || 1) + 1;
        } else {
            carrinho.push({ nome, preco, foto, quantidade: 1 });
        }

        atualizarCarrinho();
    });
});

atualizarCarrinho();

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
let imagemAtual = 0;

if (imagensHero.length > 1) {
    setInterval(() => {
        imagensHero[imagemAtual].classList.remove("ativo");
        imagemAtual = (imagemAtual + 1) % imagensHero.length;
        imagensHero[imagemAtual].classList.add("ativo");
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

        const posicao = favoritos.findIndex((f) => f.nome === nome);

        if (posicao === -1) {
            favoritos.push({ nome, preco, foto });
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
                <h2>${usuario.nome || "Cliente"}</h2>
            </div>
            <div class="perfil-dados">
                <div class="perfil-linha">
                    <strong>E-mail</strong>
                    <p>${usuario.email || "-"}</p>
                </div>
                <div class="perfil-linha">
                    <strong>Telefone</strong>
                    <p>${usuario.numero || "-"}</p>
                </div>
                <div class="perfil-linha">
                    <strong>Endereço de entrega</strong>
                    <p>${enderecoTexto}</p>
                </div>
            </div>
            <div class="perfil-resumo-itens">
                <div class="perfil-badge">♥ ${totalFav} favorito(s)</div>
                <div class="perfil-badge">🛍️ ${totalCar} no carrinho</div>
            </div>
            <button type="button" class="perfil-sair">Sair da conta</button>
        </div>
    `;

    overlay.querySelector(".perfil-fechar").addEventListener("click", fecharModalPerfil);
    overlay.querySelector(".perfil-sair").addEventListener("click", () => {
        localStorage.removeItem("usuarioLogado");
        fecharModalPerfil();
        window.location.reload();
    });

    overlay.classList.add("aberto");
    document.body.classList.add("sem-rolagem");
}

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
        const ok = validarCampos(camposEtapa1, "Preencha nome, e-mail e número.");
        if (!ok) return;

        if (inputNumero && inputNumero.value.replace(/\D/g, "").length < 10) {
            inputNumero.classList.add("campo-erro");
            if (msgErroCadastro) msgErroCadastro.textContent = "Digite um número válido com DDD.";
            inputNumero.focus();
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

if (btnIrLoja) {
    btnIrLoja.addEventListener("click", () => {
        window.location.href = "index.html";
    });
}

if (formEntrar) {
    formEntrar.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailDigitado = formEntrar.email_login.value.trim().toLowerCase();
        const numeroDigitado = formEntrar.numero_login.value.replace(/\D/g, "");

        const usuarios = obterUsuariosCadastrados();
        const encontrado = usuarios.find(
            (u) =>
                u.email.toLowerCase() === emailDigitado &&
                u.numero.replace(/\D/g, "") === numeroDigitado
        );

        if (!encontrado) {
            if (msgErroEntrar) {
                msgErroEntrar.textContent = "Conta não encontrada. Verifique e-mail e número ou crie uma conta.";
            }
            return;
        }

        salvarUsuarioLogado(encontrado);
        window.location.href = "index.html";
    });
}

if (formCadastro && etapaLocalizacao) {
    formCadastro.addEventListener("submit", (e) => {
        e.preventDefault();

        const camposEtapa1 = etapaDados
            ? Array.from(etapaDados.querySelectorAll("input, select"))
            : [];
        if (!validarCampos(camposEtapa1, "Preencha nome, e-mail e número.")) {
            setVisibilidade(etapaLocalizacao, false);
            setVisibilidade(etapaConfirmacao, false);
            setVisibilidade(etapaDados, true, "flex");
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

        const dados = Object.fromEntries(new FormData(formCadastro));
        const favVisitante = JSON.parse(localStorage.getItem("favoritos_visitante")) || [];
        const carVisitante = JSON.parse(localStorage.getItem("carrinho_visitante")) || [];

        salvarUsuarioLogado(dados);

        if (favVisitante.length > 0) {
            localStorage.setItem(chavePerfil("favoritos"), JSON.stringify(favVisitante));
            localStorage.removeItem("favoritos_visitante");
        }
        if (carVisitante.length > 0) {
            localStorage.setItem(chavePerfil("carrinho"), JSON.stringify(carVisitante));
            localStorage.removeItem("carrinho_visitante");
        }

        setVisibilidade(etapaDados, false);
        setVisibilidade(etapaLocalizacao, false);
        setVisibilidade(etapaConfirmacao, true, "flex");

        if (resumoConfirmacao) {
            resumoConfirmacao.textContent = `${dados.nome} — ${dados.cidade}/${dados.estado}`;
        }
    });
}