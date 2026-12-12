/* =====================================================
   PÁGINA DO CARRINHO (carrinho.html)
   Precisa do js.js carregado antes (usa o login, o carrinho e a conta online dele)
   ===================================================== */

/* ---------- MUDE AQUI: dados do Pix ---------- */
const CONFIG = {
    whatsapp: LOJA.whatsapp,       // vem do js.js (dados da loja)
    pixChave: "81993598420",                  // chave Pix da loja (CPF, CNPJ, e-mail, telefone ou aleatória)
    pixNome: "LA BELA MORENA",     // nome do recebedor (até 25 letras, sem acento)
    pixCidade: "PAUDALHO"          // cidade do recebedor (até 15 letras, sem acento)
};

/* ---------- Itens: compra direta (1 peça) ou carrinho inteiro ---------- */
const modoDireto = new URLSearchParams(window.location.search).get("direto") === "1";
let itens;

if (modoDireto) {
    try {
        itens = JSON.parse(sessionStorage.getItem("compraDireta")) || [];
    } catch {
        itens = [];
    }
} else {
    itens = carrinho;   // mesma lista do js.js (mexer aqui atualiza o painel e o contador)
}

function salvarItens() {
    if (modoDireto) {
        sessionStorage.setItem("compraDireta", JSON.stringify(itens));
    } else {
        atualizarCarrinho();
    }
    desenharItens();
}

function limparItens() {
    if (modoDireto) {
        sessionStorage.removeItem("compraDireta");
        itens.length = 0;
    } else {
        itens.length = 0;
        atualizarCarrinho();
    }
}

/* ---------- Elementos ---------- */
const usuario = obterUsuarioLogado();
const blocoEndereco = document.getElementById("bloco-endereco");
const conteudoEndereco = document.getElementById("endereco-conteudo");
const listaItens = document.getElementById("itens-checkout");
const totalCheckout = document.getElementById("total-checkout");
const blocoPagamento = document.getElementById("bloco-pagamento");
const blocoPix = document.getElementById("bloco-pix");
const blocoSucesso = document.getElementById("bloco-sucesso");
const campoTroco = document.getElementById("campo-troco");
const inputTroco = document.getElementById("troco");
const erroCheckout = document.getElementById("erro-checkout");
const botaoConfirmar = document.getElementById("confirmar-pagamento");

/* linhas "Subtotal" e "Entrega" aparecem acima do total quando há taxa */
const resumoValores = document.createElement("div");
resumoValores.id = "resumo-valores";
const caixaTotal = document.querySelector(".checkout-total");
if (caixaTotal) caixaTotal.before(resumoValores);

let recebimento = "";          // "entrega" ou "retirada"
let configLoja = { entrega_ativa: true, retirada_ativa: true, entrega_taxa: 0 };
let enviando = false;

function novo(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
}

/* ---------- Como receber: entrega ou retirada ---------- */
function textoEndereco(u) {
    const linha1 = `${u.rua || ""}, Nº ${u.numero_casa || ""} - ${u.bairro || ""}`;
    const linha2 = `${u.cidade || ""}/${u.estado || ""}`;
    return { linha1, linha2, ref: u.ponto_referencia || "" };
}

function enderecoCompleto(u) {
    return !!(u.rua && u.numero_casa && u.bairro && u.cidade && u.estado);
}

function taxaAtual() {
    return recebimento === "entrega" ? (Number(configLoja.entrega_taxa) || 0) : 0;
}

function desenharRecebimento() {
    const titulo = blocoEndereco.querySelector("h3");
    if (titulo) titulo.textContent = "Como você quer receber?";
    conteudoEndereco.innerHTML = "";

    if (!usuario) {
        conteudoEndereco.append(novo("p", "", "Entre na sua conta para escolher entrega ou retirada e finalizar o pedido."));
        const link = novo("a", "btn-comprar", "Entrar ou criar conta");
        link.href = "login.html?voltar=carrinho";
        conteudoEndereco.appendChild(link);
        return;
    }

    const opcoes = [];
    if (configLoja.entrega_ativa !== false) opcoes.push({ valor: "entrega", titulo: "Entrega", sub: "no seu endereço" });
    if (configLoja.retirada_ativa !== false) opcoes.push({ valor: "retirada", titulo: "Retirar na loja", sub: "sem custo" });

    if (!opcoes.some((o) => o.valor === recebimento)) {
        recebimento = opcoes.length === 1 ? opcoes[0].valor : "";
    }

    const grade = novo("div", "recebimento");
    opcoes.forEach((o) => {
        const rotulo = novo("label", "recebimento-opcao" + (recebimento === o.valor ? " ativo" : ""));
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "recebimento";
        radio.value = o.valor;
        radio.checked = recebimento === o.valor;
        radio.addEventListener("change", () => {
            recebimento = o.valor;
            erroCheckout.textContent = "";
            desenharRecebimento();
            atualizarTotais();
        });

        const texto = document.createElement("span");
        texto.append(novo("strong", "", o.titulo), novo("small", "", o.sub));
        rotulo.append(radio, texto);
        grade.appendChild(rotulo);
    });
    conteudoEndereco.appendChild(grade);

    const detalhe = novo("div", "recebimento-detalhe");

    if (recebimento === "entrega") {
        if (enderecoCompleto(usuario)) {
            const e = textoEndereco(usuario);
            detalhe.append(
                novo("p", "endereco-nome", usuario.nome || "Cliente"),
                novo("p", "", e.linha1),
                novo("p", "", e.linha2)
            );
            if (e.ref) detalhe.appendChild(novo("p", "endereco-ref", `Referência: ${e.ref}`));
        } else {
            detalhe.appendChild(novo("p", "recebimento-aviso", "Seu endereço está incompleto. Complete para pedir entrega."));
        }

        const taxa = taxaAtual();
        detalhe.appendChild(novo("p", "recebimento-nota", taxa > 0
            ? `Taxa de entrega: ${formatarReais(taxa)}. O prazo é confirmado pelo WhatsApp.`
            : "Frete e prazo confirmados pelo WhatsApp."));

        const corrigir = novo("button", "link-acao", "Corrigir meu endereço");
        corrigir.type = "button";
        corrigir.addEventListener("click", () => {
            criarOuAbrirModalPerfil(usuario);
            mostrarFormularioPerfil(usuario);
        });
        detalhe.appendChild(corrigir);
    } else if (recebimento === "retirada") {
        detalhe.appendChild(novo("p", "endereco-nome", LOJA.nome));
        LOJA.endereco.forEach((linha) => detalhe.appendChild(novo("p", "", linha)));
        LOJA.horarios.slice(0, 2).forEach(([dia, hora]) => {
            detalhe.appendChild(novo("p", "endereco-ref", `${dia}: ${hora}`));
        });
        detalhe.appendChild(novo("p", "recebimento-nota", "Avisamos pelo WhatsApp quando o pedido estiver pronto."));
    }

    conteudoEndereco.appendChild(detalhe);
}

/* ---------- Itens e total ---------- */
function atualizarTotais() {
    const subtotal = totalDoCarrinho(itens);
    const taxa = taxaAtual();

    resumoValores.innerHTML = "";
    if (taxa > 0 && itens.length > 0) {
        [["Subtotal", subtotal], ["Entrega", taxa]].forEach(([rotulo, valor]) => {
            const linha = novo("div", "resumo-linha");
            linha.append(novo("span", "", rotulo), novo("span", "", formatarReais(valor)));
            resumoValores.appendChild(linha);
        });
    }

    totalCheckout.textContent = formatarReais(subtotal + taxa);
}

function desenharItens() {
    listaItens.innerHTML = "";

    if (itens.length === 0) {
        listaItens.appendChild(novo("p", "painel-vazio", "Nenhum item para comprar."));
    }

    itens.forEach((item) => {
        const linha = novo("div", "item-painel");

        const foto = document.createElement("img");
        foto.src = item.foto;
        foto.alt = item.nome;

        const info = novo("div", "item-info");
        const qtd = novo("div", "qtd");
        const menos = novo("button", "", "−");
        menos.type = "button";
        menos.setAttribute("aria-label", "Diminuir quantidade");
        menos.addEventListener("click", () => mudarQtd(item, -1));
        const mais = novo("button", "", "+");
        mais.type = "button";
        mais.setAttribute("aria-label", "Aumentar quantidade");
        mais.addEventListener("click", () => mudarQtd(item, 1));
        qtd.append(menos, novo("span", "", item.quantidade || 1), mais);
        info.append(novo("h3", "", item.nome), novo("p", "", item.preco));
        if (textoOpcoes(item)) info.appendChild(novo("p", "item-opcoes", textoOpcoes(item)));
        info.appendChild(qtd);

        const subtotal = novo("strong", "item-subtotal", formatarReais(precoParaNumero(item.preco) * (item.quantidade || 1)));

        const remover = novo("button", "item-remover", "×");
        remover.type = "button";
        remover.setAttribute("aria-label", "Remover item");
        remover.addEventListener("click", () => {
            itens.splice(itens.indexOf(item), 1);
            salvarItens();
        });

        linha.append(foto, info, subtotal, remover);
        listaItens.appendChild(linha);
    });

    atualizarTotais();
}

function mudarQtd(item, delta) {
    item.quantidade = (item.quantidade || 1) + delta;
    if (item.quantidade <= 0) itens.splice(itens.indexOf(item), 1);
    salvarItens();
}

/* ---------- Pagamento ---------- */
function formaSelecionada() {
    const marcado = document.querySelector('input[name="pagamento"]:checked');
    return marcado ? marcado.value : "";
}

document.querySelectorAll('input[name="pagamento"]').forEach((radio) => {
    radio.addEventListener("change", () => {
        campoTroco.hidden = formaSelecionada() !== "dinheiro";
        erroCheckout.textContent = "";
        document.querySelectorAll(".pagamento-opcao").forEach((o) => {
            o.classList.toggle("ativo", o.querySelector("input").checked);
        });
    });
});

/* ---------- Mensagem do WhatsApp (usa os dados oficiais do pedido gravado) ---------- */
function nomeDaForma(forma) {
    return { cartao: "Cartão", dinheiro: "Dinheiro", pix: "Pix" }[forma] || forma;
}

function montarMensagem(pedido) {
    const linhas = [];

    linhas.push(`*NOVO PEDIDO #${pedido.id} - LA BELA MORENA*`, "");
    linhas.push(`*Cliente:* ${pedido.cliente_nome || ""}`);
    linhas.push(`*Telefone:* ${pedido.cliente_telefone || ""}`);
    linhas.push(`*E-mail:* ${pedido.cliente_email || ""}`, "");

    if (pedido.tipo_entrega === "entrega" && pedido.endereco) {
        const e = pedido.endereco;
        linhas.push("*Recebimento:* ENTREGA");
        linhas.push(`${e.rua}, Nº ${e.numero_casa} - ${e.bairro}`);
        linhas.push(`${e.cidade}/${e.estado}`);
        if (e.ponto_referencia) linhas.push(`Referência: ${e.ponto_referencia}`);
    } else {
        linhas.push("*Recebimento:* RETIRADA NA LOJA");
    }

    linhas.push("", "*Itens:*");
    pedido.itens.forEach((item, i) => {
        const partes = [];
        if (item.cor) partes.push(`Cor: ${item.cor}`);
        if (item.tamanho) partes.push(`Tam: ${item.tamanho}`);
        const opcoes = partes.length ? ` (${partes.join(", ")})` : "";
        linhas.push(`${i + 1}. ${item.nome}${opcoes} - ${item.quantidade}x ${formatarReais(Number(item.preco_unitario))} = ${formatarReais(Number(item.subtotal))}`);
    });

    linhas.push("");
    if (Number(pedido.taxa_entrega) > 0) {
        linhas.push(`*Subtotal:* ${formatarReais(Number(pedido.subtotal))}`);
        linhas.push(`*Entrega:* ${formatarReais(Number(pedido.taxa_entrega))}`);
    }
    linhas.push(`*Total:* ${formatarReais(Number(pedido.total))}`, "");

    let pagamento = nomeDaForma(pedido.forma_pagamento);
    if (pedido.forma_pagamento === "dinheiro" && pedido.troco) pagamento += ` (troco para ${pedido.troco})`;
    if (pedido.forma_pagamento === "pix") pagamento += " (pagamento feito, comprovante em seguida)";
    linhas.push(`*Pagamento:* ${pagamento}`);

    return linhas.join("\n");
}

function linkWhatsapp(pedido) {
    return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(montarMensagem(pedido))}`;
}

function mostrarSucesso(pedido) {
    sessionStorage.removeItem("pedidoPix");

    document.querySelectorAll(".checkout-bloco").forEach((bloco) => {
        bloco.hidden = bloco !== blocoSucesso;
    });

    blocoSucesso.innerHTML = "";
    blocoSucesso.appendChild(novo("h3", "", `Pedido #${pedido.id} registrado!`));

    const entrega = pedido.tipo_entrega === "entrega";
    blocoSucesso.appendChild(novo("p", "", entrega
        ? "Recebemos o seu pedido para entrega. Falta só enviar a mensagem pelo WhatsApp para a gente combinar os detalhes."
        : "Recebemos o seu pedido para retirada na loja. Falta só enviar a mensagem pelo WhatsApp para a gente avisar quando estiver pronto."));

    const whatsapp = novo("a", "btn-confirmar-pagamento", "Enviar pedido pelo WhatsApp");
    whatsapp.href = linkWhatsapp(pedido);
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener noreferrer";
    blocoSucesso.appendChild(whatsapp);

    const voltar = novo("a", "btn-comprar", "Voltar à loja");
    voltar.href = "index.html";
    blocoSucesso.appendChild(voltar);

    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- Pix (BR Code "copia e cola" + QR) ---------- */
function semAcento(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
}

function campoPix(id, valor) {
    return id + String(valor.length).padStart(2, "0") + valor;
}

function crc16(texto) {
    let crc = 0xFFFF;
    for (let i = 0; i < texto.length; i++) {
        crc ^= texto.charCodeAt(i) << 8;
        for (let b = 0; b < 8; b++) {
            crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
            crc &= 0xFFFF;
        }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
}

function gerarCodigoPix(chave, valor) {
    const nome = semAcento(CONFIG.pixNome).slice(0, 25);
    const cidade = semAcento(CONFIG.pixCidade).slice(0, 15);

    const conta = campoPix("00", "br.gov.bcb.pix") + campoPix("01", chave);

    const corpo =
        campoPix("00", "01") +
        campoPix("26", conta) +
        campoPix("52", "0000") +
        campoPix("53", "986") +
        campoPix("54", valor.toFixed(2)) +
        campoPix("58", "BR") +
        campoPix("59", nome) +
        campoPix("60", cidade) +
        campoPix("62", campoPix("05", "***")) +
        "6304";

    return corpo + crc16(corpo);
}

function copiar(texto, botao) {
    const original = botao.textContent;
    const pronto = () => {
        botao.textContent = "Copiado ✓";
        setTimeout(() => { botao.textContent = original; }, 1500);
    };

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(texto).then(pronto).catch(() => copiarAntigo(texto, pronto));
    } else {
        copiarAntigo(texto, pronto);
    }
}

function copiarAntigo(texto, pronto) {
    const campo = document.createElement("textarea");
    campo.value = texto;
    campo.style.position = "fixed";
    campo.style.opacity = "0";
    document.body.appendChild(campo);
    campo.select();
    try { document.execCommand("copy"); pronto(); } catch { /* sem suporte */ }
    campo.remove();
}

function mostrarPix(pedido) {
    // guarda o pedido para a tela não se perder se a cliente atualizar a página antes de pagar
    sessionStorage.setItem("pedidoPix", JSON.stringify(pedido));

    const total = Number(pedido.total);
    const codigo = gerarCodigoPix(CONFIG.pixChave.trim(), total);

    const titulo = blocoPix.querySelector("h3");
    if (titulo) titulo.textContent = `Pague com Pix · Pedido #${pedido.id}`;
    document.getElementById("pix-valor").textContent = formatarReais(total);
    document.getElementById("pix-chave-texto").textContent = CONFIG.pixChave.trim();

    const areaQr = document.getElementById("pix-qr");
    areaQr.innerHTML = "";
    if (window.QRCode) {
        new QRCode(areaQr, { text: codigo, width: 220, height: 220, correctLevel: QRCode.CorrectLevel.M });
    } else {
        areaQr.textContent = "Não foi possível gerar o QR code. Use a chave ou o código abaixo.";
    }

    document.getElementById("copiar-chave").onclick = (e) => copiar(CONFIG.pixChave.trim(), e.currentTarget);
    document.getElementById("copiar-codigo").onclick = (e) => copiar(codigo, e.currentTarget);

    const enviar = document.getElementById("pix-enviar");
    enviar.href = linkWhatsapp(pedido);
    enviar.onclick = () => { setTimeout(() => mostrarSucesso(pedido), 400); };

    document.querySelectorAll(".checkout-bloco").forEach((bloco) => {
        bloco.hidden = bloco !== blocoPix;
    });
    blocoPix.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- Registrar o pedido no servidor ---------- */
function mostrarErroPedido(erro) {
    const mensagem = String((erro && erro.message) || "");
    const partes = mensagem.split("|");
    erroCheckout.textContent = "";

    if (partes.length > 1 && /^[A-Z]+$/.test(partes[0])) {
        erroCheckout.textContent = partes.slice(1).join("|");
        if (partes[0] === "LOGIN") adicionarLinkEntrar();
        return;
    }

    if (/permission denied|jwt/i.test(mensagem)) {
        erroCheckout.textContent = "Sua sessão expirou. ";
        adicionarLinkEntrar();
        return;
    }

    erroCheckout.textContent = "Não foi possível registrar o pedido agora. Confira sua internet e tente de novo.";
}

function adicionarLinkEntrar() {
    const link = novo("a", "", "Entrar de novo");
    link.href = "login.html?voltar=carrinho";
    erroCheckout.append(" ", link);
}

async function registrarPedido(forma) {
    enviando = true;
    const textoOriginal = botaoConfirmar.textContent;
    botaoConfirmar.disabled = true;
    botaoConfirmar.textContent = "Registrando pedido...";

    try {
        const cliente = await obterNuvem();
        if (!cliente) {
            erroCheckout.textContent = nuvemAtiva
                ? "Não foi possível conectar ao servidor. Confira sua internet e tente de novo."
                : "Os pedidos online ainda não estão ligados (falta configurar o Supabase).";
            return;
        }

        const { data, error } = await cliente.rpc("criar_pedido", {
            p_itens: itens.map((item) => ({
                produto_id: item.id || "",
                nome: item.nome,
                cor: item.cor || "",
                tamanho: item.tamanho || "",
                quantidade: item.quantidade || 1
            })),
            p_tipo_entrega: recebimento,
            p_forma_pagamento: forma,
            p_troco: forma === "dinheiro" ? inputTroco.value.trim() : ""
        });

        if (error || !data) {
            mostrarErroPedido(error);
            return;
        }

        limparItens();   // o pedido já está gravado: o carrinho esvazia

        if (forma === "pix") {
            mostrarPix(data);
        } else {
            // abre o WhatsApp com a mensagem pronta (se o navegador bloquear, o botão da tela resolve)
            const janela = window.open(linkWhatsapp(data), "_blank");
            if (janela) janela.opener = null;
            mostrarSucesso(data);
        }
    } catch (erro) {
        mostrarErroPedido(erro);
    } finally {
        enviando = false;
        botaoConfirmar.disabled = false;
        botaoConfirmar.textContent = textoOriginal;
    }
}

/* ---------- Confirmar pagamento ---------- */
botaoConfirmar.addEventListener("click", () => {
    if (enviando) return;
    erroCheckout.textContent = "";

    if (!usuario) {
        erroCheckout.textContent = "Entre na sua conta para finalizar a compra.";
        return;
    }
    if (itens.length === 0) {
        erroCheckout.textContent = "Não há itens para comprar.";
        return;
    }
    if (!recebimento) {
        erroCheckout.textContent = "Escolha entre entrega e retirada na loja.";
        return;
    }
    if (recebimento === "entrega" && !enderecoCompleto(usuario)) {
        erroCheckout.textContent = 'Complete seu endereço em "Corrigir meu endereço" para pedir entrega.';
        return;
    }

    const forma = formaSelecionada();
    if (!forma) {
        erroCheckout.textContent = "Escolha uma forma de pagamento.";
        return;
    }
    if (forma === "pix" && !CONFIG.pixChave.trim()) {
        erroCheckout.textContent = "A chave Pix da loja ainda não foi configurada (carrinho.js).";
        return;
    }

    registrarPedido(forma);
});

/* ---------- Configurações da loja (taxa de entrega, entrega/retirada ligadas) ---------- */
async function carregarConfiguracoes() {
    const cliente = await obterNuvem();
    if (!cliente) return;

    const { data, error } = await cliente.from("configuracoes").select("chave, valor");
    if (error || !data) return;

    data.forEach((linha) => { configLoja[linha.chave] = linha.valor; });
    desenharRecebimento();
    atualizarTotais();
}

/* ---------- Início ---------- */
desenharRecebimento();
desenharItens();
carregarConfiguracoes();

// atualizou a página no meio de um pagamento por Pix: mostra de novo o QR Code do pedido
try {
    const pedidoPix = JSON.parse(sessionStorage.getItem("pedidoPix"));
    if (pedidoPix && pedidoPix.id && CONFIG.pixChave.trim()) mostrarPix(pedidoPix);
} catch {
    sessionStorage.removeItem("pedidoPix");
}
