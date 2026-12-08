/* =====================================================
   PÁGINA DA PEÇA (produto.html?id=...)
   Precisa de produtos.js e js.js carregados antes
   ===================================================== */

const params = new URLSearchParams(window.location.search);
const produtoAtual = typeof CATALOGO !== "undefined"
    ? CATALOGO.find((p) => p.id === params.get("id"))
    : null;

const detalhe = document.getElementById("detalhe");

if (!produtoAtual) {
    document.getElementById("produto-nao-encontrado").hidden = false;
} else {
    detalhe.hidden = false;
    document.title = produtoAtual.nome + " - LA BELA MORENA";

    const fotoPrincipal = document.getElementById("detalhe-foto");
    const miniaturas = document.getElementById("detalhe-miniaturas");
    const grupoCores = document.getElementById("grupo-cores");
    const listaCores = document.getElementById("lista-cores");
    const nomeCor = document.getElementById("cor-escolhida");
    const grupoTamanhos = document.getElementById("grupo-tamanhos");
    const listaTamanhos = document.getElementById("lista-tamanhos");
    const nomeTamanho = document.getElementById("tamanho-escolhido");
    const erroProduto = document.getElementById("erro-produto");
    const botaoFav = document.getElementById("favoritar-produto");

    const cores = produtoAtual.cores || [];
    const tamanhos = produtoAtual.tamanhos || [];
    const todasFotos = [produtoAtual.foto, ...(produtoAtual.fotos || [])];

    // escolha atual (pode vir salva dos favoritos pelo link)
    const salvo = favoritos.find((f) => f.nome === produtoAtual.nome) || {};
    const corInicial = params.get("cor") || salvo.cor;
    const tamanhoInicial = params.get("tamanho") || salvo.tamanho;
    let corEscolhida = cores.some((c) => c.nome === corInicial) ? corInicial : "";
    let tamanhoEscolhido = tamanhos.includes(tamanhoInicial) ? tamanhoInicial : "";
    if (cores.length === 1) corEscolhida = cores[0].nome;
    if (tamanhos.length === 1) tamanhoEscolhido = tamanhos[0];

    /* ---------- textos ---------- */
    document.getElementById("detalhe-nome").textContent = produtoAtual.nome;
    document.getElementById("detalhe-preco").textContent = produtoAtual.preco;
    const descricao = document.getElementById("detalhe-descricao");
    descricao.textContent = produtoAtual.descricao || "";
    descricao.hidden = !produtoAtual.descricao;

    /* ---------- fotos ---------- */
    function mostrarFoto(src) {
        fotoPrincipal.src = src;
        fotoPrincipal.alt = produtoAtual.nome;
        miniaturas.querySelectorAll("img").forEach((m) => {
            m.classList.toggle("ativa", m.getAttribute("src") === src);
        });
    }

    if (todasFotos.length > 1) {
        todasFotos.forEach((src) => {
            const mini = document.createElement("img");
            mini.src = src;
            mini.alt = produtoAtual.nome;
            mini.addEventListener("click", () => mostrarFoto(src));
            miniaturas.appendChild(mini);
        });
    }

    function corAtual() {
        return cores.find((c) => c.nome === corEscolhida) || null;
    }

    function fotoDoItem() {
        const cor = corAtual();
        return (cor && cor.foto) || produtoAtual.foto;
    }

    /* ---------- cores ---------- */
    function desenharCores() {
        listaCores.innerHTML = "";
        cores.forEach((cor) => {
            const botao = document.createElement("button");
            botao.type = "button";
            botao.className = "opcao cor-opcao";
            botao.classList.toggle("ativa", cor.nome === corEscolhida);

            if (cor.hex) {
                const bolinha = document.createElement("span");
                bolinha.className = "cor-bolinha";
                bolinha.style.background = cor.hex;
                botao.appendChild(bolinha);
            }
            botao.appendChild(document.createTextNode(cor.nome));

            botao.addEventListener("click", () => {
                corEscolhida = cor.nome;
                erroProduto.textContent = "";
                aplicarEscolha(true);
            });
            listaCores.appendChild(botao);
        });
    }

    /* ---------- tamanhos ---------- */
    function desenharTamanhos() {
        listaTamanhos.innerHTML = "";
        tamanhos.forEach((tam) => {
            const botao = document.createElement("button");
            botao.type = "button";
            botao.className = "opcao";
            botao.classList.toggle("ativa", tam === tamanhoEscolhido);
            botao.textContent = tam;
            botao.addEventListener("click", () => {
                tamanhoEscolhido = tam;
                erroProduto.textContent = "";
                aplicarEscolha(true);
            });
            listaTamanhos.appendChild(botao);
        });
    }

    grupoCores.hidden = cores.length === 0;
    grupoTamanhos.hidden = tamanhos.length === 0;

    function aplicarEscolha(salvarNosFavoritos) {
        nomeCor.textContent = corEscolhida || "escolha";
        nomeTamanho.textContent = tamanhoEscolhido || "escolha";
        desenharCores();
        desenharTamanhos();

        const cor = corAtual();
        if (cor && cor.foto) mostrarFoto(cor.foto);

        // se a peça já é favorita, a cor e o tamanho escolhidos ficam salvos nela
        const favorito = favoritos.find((f) => f.nome === produtoAtual.nome);
        if (salvarNosFavoritos && favorito && (favorito.cor !== corEscolhida || favorito.tamanho !== tamanhoEscolhido)) {
            favorito.cor = corEscolhida;
            favorito.tamanho = tamanhoEscolhido;
            favorito.foto = fotoDoItem();
            atualizarFavoritos();
        }
    }

    /* ---------- item (o que vai para o carrinho / favoritos) ---------- */
    function itemEscolhido() {
        return {
            id: produtoAtual.id,
            nome: produtoAtual.nome,
            preco: produtoAtual.preco,
            foto: fotoDoItem(),
            cor: corEscolhida,
            tamanho: tamanhoEscolhido,
            quantidade: 1
        };
    }

    function opcoesCompletas() {
        if (cores.length > 0 && !corEscolhida) {
            erroProduto.textContent = "Escolha a cor.";
            return false;
        }
        if (tamanhos.length > 0 && !tamanhoEscolhido) {
            erroProduto.textContent = "Escolha o tamanho.";
            return false;
        }
        erroProduto.textContent = "";
        return true;
    }

    /* ---------- botões ---------- */
    document.getElementById("add-carrinho-produto").addEventListener("click", () => {
        if (!opcoesCompletas()) return;
        adicionarAoCarrinho(itemEscolhido());
        abrirCarrinho();
    });

    document.getElementById("comprar-agora-produto").addEventListener("click", () => {
        if (!opcoesCompletas()) return;
        sessionStorage.setItem("compraDireta", JSON.stringify([itemEscolhido()]));
        window.location.href = "carrinho.html?direto=1";
    });

    botaoFav.addEventListener("click", () => {
        const posicao = favoritos.findIndex((f) => f.nome === produtoAtual.nome);
        if (posicao === -1) {
            const { nome, preco, foto, id, cor, tamanho } = itemEscolhido();
            favoritos.push({ id, nome, preco, foto, cor, tamanho });
        } else {
            favoritos.splice(posicao, 1);
        }
        atualizarFavoritos();
    });

    // js.js chama esta função toda vez que os favoritos mudam
    window.aoMudarFavoritos = function () {
        const ehFavorito = favoritos.some((f) => f.nome === produtoAtual.nome);
        botaoFav.classList.toggle("ativo", ehFavorito);
        botaoFav.textContent = ehFavorito ? "♥ Favoritado" : "♡ Favoritar";
    };

    /* ---------- voltar ---------- */
    document.getElementById("voltar-produto").addEventListener("click", (e) => {
        if (document.referrer && document.referrer.includes(window.location.host)) {
            e.preventDefault();
            window.history.back();
        }
    });

    /* ---------- início ---------- */
    mostrarFoto(fotoDoItem());
    aplicarEscolha();
    window.aoMudarFavoritos();
}