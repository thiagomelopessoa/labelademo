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

/* ---------- CARRINHO ---------- */
let totalCarinho = 0;
const contador = document.getElementById("contador-carrinho");

document.querySelectorAll(".btn-carrinho").forEach((botao) => {
    botao.addEventListener("click", () => {
        totalCarinho++;
        if (contador) {
            contador.textContent = totalCarinho;
            contador.classList.add("visivel");
        }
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
let imagemAtual = 0;

if (imagensHero.length > 1) {
    setInterval(() => {
        imagensHero[imagemAtual].classList.remove("ativo");
        imagemAtual = (imagemAtual + 1) % imagensHero.length;
        imagensHero[imagemAtual].classList.add("ativo");
    }, 5000);
}

/* ---------- FAVORITOS (painel lateral) ---------- */
const painelFavoritos = document.getElementById("painel-favoritos");
const painelFundo = document.getElementById("painel-fundo");
const listaFavoritos = document.getElementById("lista-favoritos");
const contadorFavoritos = document.getElementById("contador-favoritos");
const botaoFavoritos = document.getElementById("botao-favoritos");
const fecharFavoritosBtn = document.getElementById("fechar-favoritos");

let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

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
    localStorage.setItem("favoritos", JSON.stringify(favoritos));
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
    if (e.key === "Escape") fecharFavoritos();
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

/* ---------- BOTÃO MINHA CONTA E PÁGINA DE LOGIN ---------- */
const btnConta = document.querySelector('button[aria-label="Minha conta"]');

if (btnConta) {
    btnConta.addEventListener("click", () => {
        window.location.href = "login.html";
    });
}

const btnCriarConta = document.querySelector(".login-box .tela-inicial .criar");
const telaInicial = document.querySelector(".login-box .tela-inicial");
const formCadastro = document.querySelector(".login-box .form-cadastro");
const btnVoltarLogin = document.querySelector(".login-box .voltar-login");

if (btnCriarConta && telaInicial && formCadastro) {
    btnCriarConta.addEventListener("click", () => {
        telaInicial.style.display = "none";
        formCadastro.style.display = "flex";
    });
}

if (btnVoltarLogin && telaInicial && formCadastro) {
    btnVoltarLogin.addEventListener("click", () => {
        formCadastro.style.display = "none";
        telaInicial.style.display = "flex";
    });
}

if (formCadastro) {
    formCadastro.addEventListener("submit", (e) => {
        e.preventDefault();
        const dados = Object.fromEntries(new FormData(formCadastro));
        console.log("Dados de cadastro:", dados);
    });
}