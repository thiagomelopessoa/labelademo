const menu = document.getElementById("menu");
let ultimoScroll = window.scrollY;

function atualizarMenu() {
    const atual = window.scrollY;
    const diferenca = atual - ultimoScroll;

    // no topo da página, sempre transparente
    if (atual <= 50) {
        menu.classList.remove("rolou");
        ultimoScroll = atual;
        return;
    }

    // ignora movimentos muito pequenos, para não ficar piscando
    if (Math.abs(diferenca) < 5) return;

    if (diferenca > 0) {
        menu.classList.add("rolou");      // rolando para baixo: colorido
    } else {
        menu.classList.remove("rolou");   // rolando para cima: transparente
    }

    ultimoScroll = atual;
}

window.addEventListener("scroll", atualizarMenu);
atualizarMenu();

/* ---------- Menu do celular (três barrinhas) ---------- */
const botaoMenu = document.getElementById("botao-menu");
const linksMenu = document.getElementById("menu-links");

function fecharMenu() {
    linksMenu.classList.remove("aberto");
    botaoMenu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
}

botaoMenu.addEventListener("click", () => {
    const abriu = linksMenu.classList.toggle("aberto");
    botaoMenu.classList.toggle("aberto", abriu);
    botaoMenu.setAttribute("aria-expanded", abriu ? "true" : "false");
});

linksMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", fecharMenu);
});

/*--FAVORITO--*/

document.querySelectorAll('.btn-favorito').forEach((botao) => {
    botao.addEventListener('click', () => {
        const ativo = botao.classList.toggle('ativo');
        botao.textContent = ativo ? "♥" : "♡";
    });
});

/*--cariinho--*/

let totalCarinho = 0;
const contador = document.getElementById('contador-carrinho');

document.querySelectorAll('.btn-carrinho').forEach((botao) => {
    botao.addEventListener('click', () => {
        totalCarinho++
        contador.textContent = totalCarinho
        contador.classList.add('visivel');
    });
});

const tipo = new URLSearchParams(window.location.search).get('tipo');

const nomesCatergorias = {
    conjuntos: 'CONJUNTOS',
    cropped: 'CROPPED',
    blusas: 'BLUSAS',
    calcas: 'CALÇAS',
    vestidos: 'VESTIDOS'
}

const tituloCategoria = document.getElementById('titulo-categoria');

if (tituloCategoria && tipo) {
    tituloCategoria.textContent = nomesCatergorias[tipo] || 'PRODUTOS'

    document.querySelectorAll('.produto').forEach((produto) => {
        if(produto.dataset.categoria !== tipo) {
            produto.style.display = 'none';
        }
    })
}

/*--BOTÃO DO WHATSAPP (aparece depois da primeira tela)--*/

const botaoWpp = document.querySelector('.whatsapp-float');
const primeiraTela = document.querySelector('.hero');

function atualizarWpp() {
    if (!botaoWpp) return;
    const limite = primeiraTela ? primeiraTela.offsetHeight - 100 : -1;
    botaoWpp.classList.toggle('visivel', window.scrollY > limite);
}

window.addEventListener('scroll', atualizarWpp);
atualizarWpp();

/*--IMAGENS DA PRIMEIRA TELA (trocam sozinhas)--*/

const imagensHero = document.querySelectorAll('.hero-slides img');
let imagemAtual = 0;

if (imagensHero.length > 1) {
    setInterval(() => {
        imagensHero[imagemAtual].classList.remove('ativo');
        imagemAtual = (imagemAtual + 1) % imagensHero.length;
        imagensHero[imagemAtual].classList.add('ativo');
    }, 5000);
}

/*--FAVORITOS (painel lateral)--*/

const painelFavoritos = document.getElementById('painel-favoritos');
const painelFundo = document.getElementById('painel-fundo');
const listaFavoritos = document.getElementById('lista-favoritos');
const contadorFavoritos = document.getElementById('contador-favoritos');
const botaoFavoritos = document.getElementById('botao-favoritos');

// lê os favoritos guardados no navegador (ou começa com a lista vazia)
let favoritos = JSON.parse(localStorage.getItem('favoritos')) || [];

// desenha os itens dentro do painel
function desenharFavoritos() {
    listaFavoritos.innerHTML = '';

    if (favoritos.length === 0) {
        listaFavoritos.innerHTML = '<p class="painel-vazio">Você ainda não favoritou nenhuma peça.</p>';
    }

    favoritos.forEach((item) => {
        const linha = document.createElement('div');
        linha.className = 'item-painel';

        const foto = document.createElement('img');
        foto.src = item.foto;
        foto.alt = item.nome;

        const info = document.createElement('div');
        info.className = 'item-info';
        const nome = document.createElement('h3');
        nome.textContent = item.nome;
        const preco = document.createElement('p');
        preco.textContent = item.preco;
        info.append(nome, preco);

        const remover = document.createElement('button');
        remover.type = 'button';
        remover.className = 'item-remover';
        remover.setAttribute('aria-label', 'Remover dos favoritos');
        remover.textContent = '×';
        remover.addEventListener('click', () => removerFavorito(item.nome));

        linha.append(foto, info, remover);
        listaFavoritos.appendChild(linha);
    });

    // número na bolinha do coração do menu
    contadorFavoritos.textContent = favoritos.length;
    contadorFavoritos.classList.toggle('visivel', favoritos.length > 0);
}

// deixa os corações das peças cheios (♥) ou vazios (♡) conforme a lista
function sincronizarCoracoes() {
    document.querySelectorAll('.produto').forEach((produto) => {
        const botao = produto.querySelector('.btn-favorito');
        if (!botao) return;

        const nome = produto.querySelector('h3').textContent.trim();
        const eFavorito = favoritos.some((f) => f.nome === nome);

        botao.classList.toggle('ativo', eFavorito);
        botao.textContent = eFavorito ? '♥' : '♡';
    });
}

// salva e atualiza tudo na tela
function atualizarFavoritos() {
    localStorage.setItem('favoritos', JSON.stringify(favoritos));
    desenharFavoritos();
    sincronizarCoracoes();
}

function removerFavorito(nome) {
    favoritos = favoritos.filter((f) => f.nome !== nome);
    atualizarFavoritos();
}

// clicar no coração de uma peça: adiciona ou tira da lista
document.querySelectorAll('.btn-favorito').forEach((botao) => {
    botao.addEventListener('click', () => {
        const produto = botao.closest('.produto');
        const nome = produto.querySelector('h3').textContent.trim();
        const preco = produto.querySelector('.preco').textContent.trim();
        const foto = produto.querySelector('img').getAttribute('src');

        const posicao = favoritos.findIndex((f) => f.nome === nome);

        if (posicao === -1) {
            favoritos.push({ nome, preco, foto });   // não estava: adiciona
        } else {
            favoritos.splice(posicao, 1);            // já estava: remove
        }

        atualizarFavoritos();
    });
});

// abrir e fechar o painel
function abrirFavoritos() {
    painelFavoritos.classList.add('aberto');
    painelFundo.classList.add('aberto');
    document.body.classList.add('sem-rolagem');
}

function fecharFavoritos() {
    painelFavoritos.classList.remove('aberto');
    painelFundo.classList.remove('aberto');
    document.body.classList.remove('sem-rolagem');
}

botaoFavoritos.addEventListener('click', abrirFavoritos);
document.getElementById('fechar-favoritos').addEventListener('click', fecharFavoritos);
painelFundo.addEventListener('click', fecharFavoritos);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharFavoritos();
});

// ao carregar a página, mostra o que já estava salvo
atualizarFavoritos();