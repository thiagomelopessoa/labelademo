/* =====================================================
   PÁGINA DO CARRINHO (carrinho.html)
   Precisa do js.js carregado antes (usa o login e o carrinho dele)
   ===================================================== */

/* ---------- MUDE AQUI: dados da loja ---------- */
const CONFIG = {
    whatsapp: "5581999999999",     // número da loja: 55 + DDD + número (só dígitos)
    pixChave: "",                  // chave Pix da loja (CPF, CNPJ, e-mail, telefone ou aleatória)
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
const blocoEndereco = document.getElementById("endereco-conteudo");
const listaItens = document.getElementById("itens-checkout");
const totalCheckout = document.getElementById("total-checkout");
const blocoPagamento = document.getElementById("bloco-pagamento");
const blocoPix = document.getElementById("bloco-pix");
const blocoSucesso = document.getElementById("bloco-sucesso");
const campoTroco = document.getElementById("campo-troco");
const inputTroco = document.getElementById("troco");
const erroCheckout = document.getElementById("erro-checkout");
const botaoConfirmar = document.getElementById("confirmar-pagamento");

function novo(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
}

/* ---------- Endereço ---------- */
function textoEndereco(u) {
    const linha1 = `${u.rua || ""}, Nº ${u.numero_casa || ""} - ${u.bairro || ""}`;
    const linha2 = `${u.cidade || ""}/${u.estado || ""}`;
    return { linha1, linha2, ref: u.ponto_referencia || "" };
}

function desenharEndereco() {
    blocoEndereco.innerHTML = "";

    if (!usuario) {
        blocoEndereco.append(
            novo("p", "", "Entre na sua conta para usarmos o seu endereço de entrega."),
        );
        const link = novo("a", "btn-comprar", "Entrar ou criar conta");
        link.href = "login.html?voltar=carrinho";
        blocoEndereco.appendChild(link);
        return;
    }

    const e = textoEndereco(usuario);
    blocoEndereco.append(
        novo("p", "endereco-nome", usuario.nome || "Cliente"),
        novo("p", "", e.linha1),
        novo("p", "", e.linha2)
    );
    if (e.ref) blocoEndereco.appendChild(novo("p", "endereco-ref", `Referência: ${e.ref}`));
}

/* ---------- Itens ---------- */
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

    totalCheckout.textContent = formatarReais(totalDoCarrinho(itens));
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

/* ---------- Mensagem do WhatsApp ---------- */
function nomeDaForma(forma) {
    return { cartao: "Cartão", dinheiro: "Dinheiro", pix: "Pix" }[forma] || forma;
}

function montarMensagem(forma) {
    const e = textoEndereco(usuario);
    const linhas = [];

    linhas.push("*NOVO PEDIDO - LA BELA MORENA*", "");
    linhas.push(`*Cliente:* ${usuario.nome || ""}`);
    linhas.push(`*Telefone:* ${usuario.numero || ""}`);
    linhas.push(`*E-mail:* ${usuario.email || ""}`, "");

    linhas.push("*Itens:*");
    itens.forEach((item, i) => {
        const qtd = item.quantidade || 1;
        const sub = formatarReais(precoParaNumero(item.preco) * qtd);
        const opcoes = textoOpcoes(item) ? ` (${textoOpcoes(item).replace(/ · /g, ", ")})` : "";
        linhas.push(`${i + 1}. ${item.nome}${opcoes} - ${qtd}x ${item.preco} = ${sub}`);
    });
    linhas.push("", `*Total:* ${formatarReais(totalDoCarrinho(itens))}`, "");

    let pagamento = nomeDaForma(forma);
    if (forma === "dinheiro" && inputTroco.value.trim()) {
        pagamento += ` (troco para ${inputTroco.value.trim()})`;
    }
    if (forma === "pix") pagamento += " (pagamento feito, comprovante em seguida)";
    linhas.push(`*Pagamento:* ${pagamento}`, "");

    linhas.push("*Endereço de entrega:*");
    linhas.push(e.linha1, e.linha2);
    if (e.ref) linhas.push(`Referência: ${e.ref}`);

    return linhas.join("\n");
}

function linkWhatsapp(forma) {
    return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(montarMensagem(forma))}`;
}

function mostrarSucesso() {
    blocoPagamento.hidden = true;
    blocoPix.hidden = true;
    blocoSucesso.hidden = false;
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

function mostrarPix() {
    const total = totalDoCarrinho(itens);
    const codigo = gerarCodigoPix(CONFIG.pixChave.trim(), total);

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
    enviar.href = linkWhatsapp("pix");
    enviar.onclick = () => { setTimeout(() => { limparItens(); mostrarSucesso(); }, 400); };

    blocoPagamento.hidden = true;
    blocoPix.hidden = false;
    blocoPix.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- Confirmar pagamento ---------- */
botaoConfirmar.addEventListener("click", () => {
    erroCheckout.textContent = "";

    if (!usuario) {
        erroCheckout.textContent = "Entre na sua conta para finalizar a compra.";
        return;
    }
    if (itens.length === 0) {
        erroCheckout.textContent = "Não há itens para comprar.";
        return;
    }

    const forma = formaSelecionada();
    if (!forma) {
        erroCheckout.textContent = "Escolha uma forma de pagamento.";
        return;
    }

    if (forma === "pix") {
        if (!CONFIG.pixChave.trim()) {
            erroCheckout.textContent = "A chave Pix da loja ainda não foi configurada (carrinho.js).";
            return;
        }
        mostrarPix();
        return;
    }

    // cartão ou dinheiro: abre o WhatsApp com o pedido pronto
    const url = linkWhatsapp(forma);
    window.open(url, "_blank", "noopener");
    limparItens();
    mostrarSucesso();
});

/* ---------- Início ---------- */
desenharEndereco();
desenharItens();