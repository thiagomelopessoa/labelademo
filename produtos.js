/* =====================================================
   CATÁLOGO DE PRODUTOS  (edite aqui: cores, tamanhos, fotos)
   -----------------------------------------------------
   id        -> nome curto usado no link (sem espaço, sem acento)
   nome      -> nome da peça (tem que ser único)
   categoria -> conjuntos | cropped | blusas | calcas | vestidos
   foto      -> foto principal (a do card)
   fotos     -> OPCIONAL: outras fotos da peça (lista de caminhos)
   cores     -> OPCIONAL: [] se a peça não tem opção de cor
                exemplo: { nome: "Preto", hex: "#111111", foto: "produtos/short-preto.jpg" }
                (a "foto" da cor é opcional: se tiver, aparece ao escolher a cor)
   tamanhos  -> OPCIONAL: [] se a peça não tem tamanho
   descricao -> OPCIONAL: texto que aparece na página da peça
   destaque  -> true = aparece em "DESTAQUE MORENA CLEAN" na página inicial
                (sem isso, a peça aparece só na categoria e na pesquisa)

   As peças das seções NOVAS abaixo usam fotos de exemplo em
   produtos/novos/. Para colocar a foto real, troque o arquivo
   (mesmo nome) ou mude o caminho aqui.
   ===================================================== */
const CATALOGO = [
    {
        id: "short",
        nome: "SHORT",
        preco: "R$49,99",
        categoria: "calcas",
        foto: "produtos/short.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "croped",
        nome: "CROPED",
        preco: "R$49,99",
        categoria: "cropped",
        foto: "produtos/croped.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "conjunto-saia",
        nome: "CONJUNTO COM SAIA",
        preco: "R$49,99",
        categoria: "conjuntos",
        foto: "produtos/conjunto saia.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "conjunto-botao",
        nome: "CONJUNTO/BOTÃO COM SAIA",
        preco: "R$49,99",
        categoria: "conjuntos",
        foto: "produtos/conjunto botao.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "camisa",
        nome: "CAMISA",
        preco: "R$49,99",
        categoria: "blusas",
        foto: "produtos/camisa.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "conjunto-tomara",
        nome: "CONJUNTO - TOMARA QUE CAIA",
        preco: "R$49,99",
        categoria: "conjuntos",
        foto: "produtos/conjunto copred.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "conjunto-bermudao",
        nome: "CONJUNTO CROPED + BERMUDÃO",
        preco: "R$49,99",
        categoria: "conjuntos",
        foto: "produtos/bermudao.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "colete",
        nome: "COLETE",
        preco: "R$49,99",
        categoria: "blusas",
        foto: "produtos/colete.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "conjunto-corset",
        nome: "CONJUNTO CORSET",
        preco: "R$49,99",
        categoria: "blusas",
        foto: "produtos/blusa.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },
    {
        id: "conjunto-bota",
        nome: "CONJUNTO + BOTA",
        preco: "R$49,99",
        categoria: "conjuntos",
        foto: "produtos/bota.png.jpg",
        fotos: [],
        cores: [],
        tamanhos: ["P", "M", "G"],
        descricao: "",
        destaque: true
    },

    /* ---------- NOVAS PEÇAS EM DESTAQUE ---------- */
    {
        id: "vestido-midi-canelado",
        nome: "VESTIDO MIDI CANELADO",
        preco: "R$129,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-midi-canelado-1.jpg",
        fotos: ["produtos/novos/vestido-midi-canelado-2.jpg", "produtos/novos/vestido-midi-canelado-3.jpg"],
        cores: [
            { nome: "Rosa", hex: "#e7a3b8", foto: "produtos/novos/vestido-midi-canelado-rosa.jpg" },
            { nome: "Nude", hex: "#e1b9a1", foto: "produtos/novos/vestido-midi-canelado-nude.jpg" },
            { nome: "Marrom", hex: "#6b4a35", foto: "produtos/novos/vestido-midi-canelado-marrom.jpg" },
            { nome: "Terracota", hex: "#b5593c", foto: "produtos/novos/vestido-midi-canelado-terracota.jpg" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Vestido midi em malha canelada, modelagem ajustada ao corpo. Peça coringa para o dia e para a noite.",
        destaque: true
    },
    {
        id: "conjunto-alfaiataria",
        nome: "CONJUNTO ALFAIATARIA",
        preco: "R$149,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-alfaiataria-1.jpg",
        fotos: ["produtos/novos/conjunto-alfaiataria-2.jpg", "produtos/novos/conjunto-alfaiataria-3.jpg"],
        cores: [
            { nome: "Rosa", hex: "#e7a3b8", foto: "produtos/novos/conjunto-alfaiataria-rosa.jpg" },
            { nome: "Vermelho", hex: "#b3262e", foto: "produtos/novos/conjunto-alfaiataria-vermelho.jpg" },
            { nome: "Cinza", hex: "#8d8d8d", foto: "produtos/novos/conjunto-alfaiataria-cinza.jpg" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Conjunto de blazer e short em alfaiataria leve, com caimento estruturado. Use junto ou separado.",
        destaque: true
    },
    {
        id: "blusa-cetim-manga-longa",
        nome: "BLUSA CETIM MANGA LONGA",
        preco: "R$79,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-cetim-manga-longa-1.jpg",
        fotos: ["produtos/novos/blusa-cetim-manga-longa-2.jpg", "produtos/novos/blusa-cetim-manga-longa-3.jpg"],
        cores: [
            { nome: "Cinza", hex: "#8d8d8d", foto: "produtos/novos/blusa-cetim-manga-longa-cinza.jpg" },
            { nome: "Caramelo", hex: "#b87333", foto: "produtos/novos/blusa-cetim-manga-longa-caramelo.jpg" },
            { nome: "Rosa", hex: "#e7a3b8", foto: "produtos/novos/blusa-cetim-manga-longa-rosa.jpg" },
            { nome: "Off white", hex: "#eee6d6", foto: "produtos/novos/blusa-cetim-manga-longa-off-white.jpg" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Blusa de cetim com manga longa e toque fluido. Elegante com calça ou saia.",
        destaque: true
    },
    {
        id: "calca-wide-leg",
        nome: "CALÇA WIDE LEG",
        preco: "R$109,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-wide-leg-1.jpg",
        fotos: ["produtos/novos/calca-wide-leg-2.jpg", "produtos/novos/calca-wide-leg-3.jpg"],
        cores: [
            { nome: "Preto", hex: "#111111", foto: "produtos/novos/calca-wide-leg-preto.jpg" },
            { nome: "Bege", hex: "#d6c2a1", foto: "produtos/novos/calca-wide-leg-bege.jpg" },
            { nome: "Caramelo", hex: "#b87333", foto: "produtos/novos/calca-wide-leg-caramelo.jpg" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Calça wide leg de cintura alta, pernas largas e confortáveis. Alonga a silhueta.",
        destaque: true
    },

    /* ---------- CONJUNTOS (só na categoria e na pesquisa) ---------- */
    {
        id: "conjunto-linho-camisa-e-short",
        nome: "CONJUNTO LINHO CAMISA E SHORT",
        preco: "R$129,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-linho-camisa-e-short-1.jpg",
        fotos: ["produtos/novos/conjunto-linho-camisa-e-short-2.jpg", "produtos/novos/conjunto-linho-camisa-e-short-3.jpg"],
        cores: [
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Azul marinho", hex: "#22365e" },
            { nome: "Preto", hex: "#111111" },
            { nome: "Cinza", hex: "#8d8d8d" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Conjunto de duas peças com modelagem confortável. Use junto ou separado."
    },
    {
        id: "conjunto-canelado-cropped-e-calca",
        nome: "CONJUNTO CANELADO CROPPED E CALÇA",
        preco: "R$114,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-canelado-cropped-e-calca-1.jpg",
        fotos: ["produtos/novos/conjunto-canelado-cropped-e-calca-2.jpg", "produtos/novos/conjunto-canelado-cropped-e-calca-3.jpg"],
        cores: [
            { nome: "Rosa chá", hex: "#efc9cf" },
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Nude", hex: "#e1b9a1" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Duas peças que combinam entre si e também com o resto do guarda-roupa."
    },
    {
        id: "conjunto-tricot-blusa-e-saia",
        nome: "CONJUNTO TRICOT BLUSA E SAIA",
        preco: "R$115,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-tricot-blusa-e-saia-1.jpg",
        fotos: ["produtos/novos/conjunto-tricot-blusa-e-saia-2.jpg", "produtos/novos/conjunto-tricot-blusa-e-saia-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Branco", hex: "#f7f5f0" },
            { nome: "Cinza", hex: "#8d8d8d" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Conjunto prático para montar o look sem pensar muito."
    },
    {
        id: "conjunto-colete-e-saia-midi",
        nome: "CONJUNTO COLETE E SAIA MIDI",
        preco: "R$151,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-colete-e-saia-midi-1.jpg",
        fotos: ["produtos/novos/conjunto-colete-e-saia-midi-2.jpg", "produtos/novos/conjunto-colete-e-saia-midi-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Rosa chá", hex: "#efc9cf" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Conjunto de duas peças com modelagem confortável. Use junto ou separado."
    },
    {
        id: "conjunto-pantacourt",
        nome: "CONJUNTO PANTACOURT",
        preco: "R$124,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-pantacourt-1.jpg",
        fotos: ["produtos/novos/conjunto-pantacourt-2.jpg", "produtos/novos/conjunto-pantacourt-3.jpg"],
        cores: [
            { nome: "Caramelo", hex: "#b87333" },
            { nome: "Lilás", hex: "#9886ba" },
            { nome: "Cinza", hex: "#8d8d8d" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Duas peças que combinam entre si e também com o resto do guarda-roupa."
    },
    {
        id: "conjunto-moletom-cropped",
        nome: "CONJUNTO MOLETOM CROPPED",
        preco: "R$101,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-moletom-cropped-1.jpg",
        fotos: ["produtos/novos/conjunto-moletom-cropped-2.jpg", "produtos/novos/conjunto-moletom-cropped-3.jpg"],
        cores: [
            { nome: "Nude", hex: "#e1b9a1" },
            { nome: "Vinho", hex: "#6d1f33" },
            { nome: "Off white", hex: "#eee6d6" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Conjunto prático para montar o look sem pensar muito."
    },
    {
        id: "conjunto-fitness-top-e-legging",
        nome: "CONJUNTO FITNESS TOP E LEGGING",
        preco: "R$117,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-fitness-top-e-legging-1.jpg",
        fotos: ["produtos/novos/conjunto-fitness-top-e-legging-2.jpg", "produtos/novos/conjunto-fitness-top-e-legging-3.jpg"],
        cores: [
            { nome: "Nude", hex: "#e1b9a1" },
            { nome: "Preto", hex: "#111111" },
            { nome: "Rosa chá", hex: "#efc9cf" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Conjunto de duas peças com modelagem confortável. Use junto ou separado."
    },
    {
        id: "conjunto-blazer-e-saia",
        nome: "CONJUNTO BLAZER E SAIA",
        preco: "R$137,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-blazer-e-saia-1.jpg",
        fotos: ["produtos/novos/conjunto-blazer-e-saia-2.jpg", "produtos/novos/conjunto-blazer-e-saia-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Bege", hex: "#d6c2a1" },
            { nome: "Branco", hex: "#f7f5f0" },
            { nome: "Rosa chá", hex: "#efc9cf" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Duas peças que combinam entre si e também com o resto do guarda-roupa."
    },
    {
        id: "conjunto-cetim-camisa-e-calca",
        nome: "CONJUNTO CETIM CAMISA E CALÇA",
        preco: "R$99,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-cetim-camisa-e-calca-1.jpg",
        fotos: ["produtos/novos/conjunto-cetim-camisa-e-calca-2.jpg", "produtos/novos/conjunto-cetim-camisa-e-calca-3.jpg"],
        cores: [
            { nome: "Branco", hex: "#f7f5f0" },
            { nome: "Vinho", hex: "#6d1f33" },
            { nome: "Preto", hex: "#111111" },
            { nome: "Vermelho", hex: "#b3262e" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Conjunto prático para montar o look sem pensar muito."
    },
    {
        id: "conjunto-estampado-saia-e-top",
        nome: "CONJUNTO ESTAMPADO SAIA E TOP",
        preco: "R$151,90",
        categoria: "conjuntos",
        foto: "produtos/novos/conjunto-estampado-saia-e-top-1.jpg",
        fotos: ["produtos/novos/conjunto-estampado-saia-e-top-2.jpg", "produtos/novos/conjunto-estampado-saia-e-top-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Off white", hex: "#eee6d6" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Conjunto de duas peças com modelagem confortável. Use junto ou separado."
    },

    /* ---------- CROPPED (só na categoria e na pesquisa) ---------- */
    {
        id: "cropped-canelado-alca",
        nome: "CROPPED CANELADO ALÇA",
        preco: "R$35,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-canelado-alca-1.jpg",
        fotos: ["produtos/novos/cropped-canelado-alca-2.jpg", "produtos/novos/cropped-canelado-alca-3.jpg"],
        cores: [
            { nome: "Lilás", hex: "#9886ba" },
            { nome: "Azul marinho", hex: "#22365e" },
            { nome: "Caramelo", hex: "#b87333" },
            { nome: "Cinza", hex: "#8d8d8d" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Cropped fácil de combinar com cintura alta, saia ou calça."
    },
    {
        id: "cropped-manga-longa",
        nome: "CROPPED MANGA LONGA",
        preco: "R$55,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-manga-longa-1.jpg",
        fotos: ["produtos/novos/cropped-manga-longa-2.jpg", "produtos/novos/cropped-manga-longa-3.jpg"],
        cores: [
            { nome: "Bege", hex: "#d6c2a1" },
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Verde", hex: "#3f6b4f" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Peça curta e versátil para os dias quentes."
    },
    {
        id: "cropped-renda",
        nome: "CROPPED RENDA",
        preco: "R$43,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-renda-1.jpg",
        fotos: ["produtos/novos/cropped-renda-2.jpg", "produtos/novos/cropped-renda-3.jpg"],
        cores: [
            { nome: "Bege", hex: "#d6c2a1" },
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Branco", hex: "#f7f5f0" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Cropped básico para o dia a dia, com caimento confortável."
    },
    {
        id: "cropped-amarracao",
        nome: "CROPPED AMARRAÇÃO",
        preco: "R$38,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-amarracao-1.jpg",
        fotos: ["produtos/novos/cropped-amarracao-2.jpg", "produtos/novos/cropped-amarracao-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Nude", hex: "#e1b9a1" },
            { nome: "Azul marinho", hex: "#22365e" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Cropped fácil de combinar com cintura alta, saia ou calça."
    },
    {
        id: "cropped-tricot-listrado",
        nome: "CROPPED TRICOT LISTRADO",
        preco: "R$35,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-tricot-listrado-1.jpg",
        fotos: ["produtos/novos/cropped-tricot-listrado-2.jpg", "produtos/novos/cropped-tricot-listrado-3.jpg"],
        cores: [
            { nome: "Vinho", hex: "#6d1f33" },
            { nome: "Cinza", hex: "#8d8d8d" },
            { nome: "Rosa chá", hex: "#efc9cf" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Peça curta e versátil para os dias quentes."
    },
    {
        id: "cropped-jeans",
        nome: "CROPPED JEANS",
        preco: "R$51,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-jeans-1.jpg",
        fotos: ["produtos/novos/cropped-jeans-2.jpg", "produtos/novos/cropped-jeans-3.jpg"],
        cores: [
            { nome: "Jeans claro", hex: "#8fb0d6" },
            { nome: "Jeans escuro", hex: "#2f4a78" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Cropped básico para o dia a dia, com caimento confortável."
    },
    {
        id: "cropped-gola-alta",
        nome: "CROPPED GOLA ALTA",
        preco: "R$38,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-gola-alta-1.jpg",
        fotos: ["produtos/novos/cropped-gola-alta-2.jpg", "produtos/novos/cropped-gola-alta-3.jpg"],
        cores: [
            { nome: "Off white", hex: "#eee6d6" },
            { nome: "Vinho", hex: "#6d1f33" },
            { nome: "Bege", hex: "#d6c2a1" },
            { nome: "Terracota", hex: "#b5593c" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Cropped fácil de combinar com cintura alta, saia ou calça."
    },
    {
        id: "cropped-decote-quadrado",
        nome: "CROPPED DECOTE QUADRADO",
        preco: "R$51,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-decote-quadrado-1.jpg",
        fotos: ["produtos/novos/cropped-decote-quadrado-2.jpg", "produtos/novos/cropped-decote-quadrado-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Caramelo", hex: "#b87333" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Peça curta e versátil para os dias quentes."
    },
    {
        id: "cropped-malha-basico",
        nome: "CROPPED MALHA BÁSICO",
        preco: "R$39,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-malha-basico-1.jpg",
        fotos: ["produtos/novos/cropped-malha-basico-2.jpg", "produtos/novos/cropped-malha-basico-3.jpg"],
        cores: [
            { nome: "Lilás", hex: "#9886ba" },
            { nome: "Cinza", hex: "#8d8d8d" },
            { nome: "Branco", hex: "#f7f5f0" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Cropped básico para o dia a dia, com caimento confortável."
    },
    {
        id: "cropped-babado",
        nome: "CROPPED BABADO",
        preco: "R$52,90",
        categoria: "cropped",
        foto: "produtos/novos/cropped-babado-1.jpg",
        fotos: ["produtos/novos/cropped-babado-2.jpg", "produtos/novos/cropped-babado-3.jpg"],
        cores: [
            { nome: "Terracota", hex: "#b5593c" },
            { nome: "Preto", hex: "#111111" },
            { nome: "Caramelo", hex: "#b87333" },
            { nome: "Rosa", hex: "#e7a3b8" }
        ],
        tamanhos: ["P", "M", "G"],
        descricao: "Cropped fácil de combinar com cintura alta, saia ou calça."
    },

    /* ---------- BLUSAS (só na categoria e na pesquisa) ---------- */
    {
        id: "blusa-manga-bufante",
        nome: "BLUSA MANGA BUFANTE",
        preco: "R$67,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-manga-bufante-1.jpg",
        fotos: ["produtos/novos/blusa-manga-bufante-2.jpg", "produtos/novos/blusa-manga-bufante-3.jpg"],
        cores: [
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Azul marinho", hex: "#22365e" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Blusa de modelagem solta e confortável, boa para o trabalho e para passear."
    },
    {
        id: "blusa-viscose-estampada",
        nome: "BLUSA VISCOSE ESTAMPADA",
        preco: "R$81,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-viscose-estampada-1.jpg",
        fotos: ["produtos/novos/blusa-viscose-estampada-2.jpg", "produtos/novos/blusa-viscose-estampada-3.jpg"],
        cores: [
            { nome: "Off white", hex: "#eee6d6" },
            { nome: "Vermelho", hex: "#b3262e" },
            { nome: "Marrom", hex: "#6b4a35" },
            { nome: "Vinho", hex: "#6d1f33" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Peça versátil que combina com calça, saia ou short."
    },
    {
        id: "blusa-gola-alta",
        nome: "BLUSA GOLA ALTA",
        preco: "R$55,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-gola-alta-1.jpg",
        fotos: ["produtos/novos/blusa-gola-alta-2.jpg", "produtos/novos/blusa-gola-alta-3.jpg"],
        cores: [
            { nome: "Nude", hex: "#e1b9a1" },
            { nome: "Azul marinho", hex: "#22365e" },
            { nome: "Cinza", hex: "#8d8d8d" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Blusa leve, fácil de usar em várias ocasiões."
    },
    {
        id: "blusa-tricot",
        nome: "BLUSA TRICOT",
        preco: "R$62,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-tricot-1.jpg",
        fotos: ["produtos/novos/blusa-tricot-2.jpg", "produtos/novos/blusa-tricot-3.jpg"],
        cores: [
            { nome: "Vermelho", hex: "#b3262e" },
            { nome: "Lilás", hex: "#9886ba" },
            { nome: "Azul marinho", hex: "#22365e" },
            { nome: "Verde oliva", hex: "#6b6f3a" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Blusa de modelagem solta e confortável, boa para o trabalho e para passear."
    },
    {
        id: "blusa-cetim-decote-v",
        nome: "BLUSA CETIM DECOTE V",
        preco: "R$75,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-cetim-decote-v-1.jpg",
        fotos: ["produtos/novos/blusa-cetim-decote-v-2.jpg", "produtos/novos/blusa-cetim-decote-v-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Vinho", hex: "#6d1f33" },
            { nome: "Terracota", hex: "#b5593c" },
            { nome: "Verde oliva", hex: "#6b6f3a" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Peça versátil que combina com calça, saia ou short."
    },
    {
        id: "blusa-camiseta-basica",
        nome: "BLUSA CAMISETA BÁSICA",
        preco: "R$84,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-camiseta-basica-1.jpg",
        fotos: ["produtos/novos/blusa-camiseta-basica-2.jpg", "produtos/novos/blusa-camiseta-basica-3.jpg"],
        cores: [
            { nome: "Branco", hex: "#f7f5f0" },
            { nome: "Azul marinho", hex: "#22365e" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Blusa leve, fácil de usar em várias ocasiões."
    },
    {
        id: "blusa-ciganinha",
        nome: "BLUSA CIGANINHA",
        preco: "R$83,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-ciganinha-1.jpg",
        fotos: ["produtos/novos/blusa-ciganinha-2.jpg", "produtos/novos/blusa-ciganinha-3.jpg"],
        cores: [
            { nome: "Verde oliva", hex: "#6b6f3a" },
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Blusa de modelagem solta e confortável, boa para o trabalho e para passear."
    },
    {
        id: "blusa-regata-canelada",
        nome: "BLUSA REGATA CANELADA",
        preco: "R$70,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-regata-canelada-1.jpg",
        fotos: ["produtos/novos/blusa-regata-canelada-2.jpg", "produtos/novos/blusa-regata-canelada-3.jpg"],
        cores: [
            { nome: "Terracota", hex: "#b5593c" },
            { nome: "Azul marinho", hex: "#22365e" },
            { nome: "Vinho", hex: "#6d1f33" },
            { nome: "Marrom", hex: "#6b4a35" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Peça versátil que combina com calça, saia ou short."
    },
    {
        id: "blusa-social-feminina",
        nome: "BLUSA SOCIAL FEMININA",
        preco: "R$55,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-social-feminina-1.jpg",
        fotos: ["produtos/novos/blusa-social-feminina-2.jpg", "produtos/novos/blusa-social-feminina-3.jpg"],
        cores: [
            { nome: "Vermelho", hex: "#b3262e" },
            { nome: "Cinza", hex: "#8d8d8d" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Blusa leve, fácil de usar em várias ocasiões."
    },
    {
        id: "blusa-tunica",
        nome: "BLUSA TÚNICA",
        preco: "R$87,90",
        categoria: "blusas",
        foto: "produtos/novos/blusa-tunica-1.jpg",
        fotos: ["produtos/novos/blusa-tunica-2.jpg", "produtos/novos/blusa-tunica-3.jpg"],
        cores: [
            { nome: "Lilás", hex: "#9886ba" },
            { nome: "Vermelho", hex: "#b3262e" },
            { nome: "Vinho", hex: "#6d1f33" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Blusa de modelagem solta e confortável, boa para o trabalho e para passear."
    },

    /* ---------- CALÇAS (só na categoria e na pesquisa) ---------- */
    {
        id: "calca-jeans-reta",
        nome: "CALÇA JEANS RETA",
        preco: "R$100,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-jeans-reta-1.jpg",
        fotos: ["produtos/novos/calca-jeans-reta-2.jpg", "produtos/novos/calca-jeans-reta-3.jpg"],
        cores: [
            { nome: "Jeans claro", hex: "#8fb0d6" },
            { nome: "Jeans escuro", hex: "#2f4a78" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Calça de cintura alta com ótimo caimento. Combina com várias blusas."
    },
    {
        id: "calca-jeans-skinny",
        nome: "CALÇA JEANS SKINNY",
        preco: "R$95,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-jeans-skinny-1.jpg",
        fotos: ["produtos/novos/calca-jeans-skinny-2.jpg", "produtos/novos/calca-jeans-skinny-3.jpg"],
        cores: [
            { nome: "Jeans claro", hex: "#8fb0d6" },
            { nome: "Jeans escuro", hex: "#2f4a78" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Calça confortável para o dia a dia e para ocasiões casuais."
    },
    {
        id: "calca-alfaiataria",
        nome: "CALÇA ALFAIATARIA",
        preco: "R$83,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-alfaiataria-1.jpg",
        fotos: ["produtos/novos/calca-alfaiataria-2.jpg", "produtos/novos/calca-alfaiataria-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Off white", hex: "#eee6d6" },
            { nome: "Rosa chá", hex: "#efc9cf" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Modelagem pensada para valorizar a silhueta e dar liberdade de movimento."
    },
    {
        id: "calca-pantalona",
        nome: "CALÇA PANTALONA",
        preco: "R$82,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-pantalona-1.jpg",
        fotos: ["produtos/novos/calca-pantalona-2.jpg", "produtos/novos/calca-pantalona-3.jpg"],
        cores: [
            { nome: "Rosa", hex: "#e7a3b8" },
            { nome: "Cinza", hex: "#8d8d8d" },
            { nome: "Branco", hex: "#f7f5f0" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Calça de cintura alta com ótimo caimento. Combina com várias blusas."
    },
    {
        id: "calca-legging",
        nome: "CALÇA LEGGING",
        preco: "R$85,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-legging-1.jpg",
        fotos: ["produtos/novos/calca-legging-2.jpg", "produtos/novos/calca-legging-3.jpg"],
        cores: [
            { nome: "Marrom", hex: "#6b4a35" },
            { nome: "Nude", hex: "#e1b9a1" },
            { nome: "Rosa chá", hex: "#efc9cf" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Calça confortável para o dia a dia e para ocasiões casuais."
    },
    {
        id: "calca-cargo",
        nome: "CALÇA CARGO",
        preco: "R$105,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-cargo-1.jpg",
        fotos: ["produtos/novos/calca-cargo-2.jpg", "produtos/novos/calca-cargo-3.jpg"],
        cores: [
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Rosa chá", hex: "#efc9cf" },
            { nome: "Lilás", hex: "#9886ba" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Modelagem pensada para valorizar a silhueta e dar liberdade de movimento."
    },
    {
        id: "calca-jogger",
        nome: "CALÇA JOGGER",
        preco: "R$100,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-jogger-1.jpg",
        fotos: ["produtos/novos/calca-jogger-2.jpg", "produtos/novos/calca-jogger-3.jpg"],
        cores: [
            { nome: "Marrom", hex: "#6b4a35" },
            { nome: "Caramelo", hex: "#b87333" },
            { nome: "Cinza", hex: "#8d8d8d" },
            { nome: "Azul marinho", hex: "#22365e" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Calça de cintura alta com ótimo caimento. Combina com várias blusas."
    },
    {
        id: "calca-flare",
        nome: "CALÇA FLARE",
        preco: "R$85,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-flare-1.jpg",
        fotos: ["produtos/novos/calca-flare-2.jpg", "produtos/novos/calca-flare-3.jpg"],
        cores: [
            { nome: "Nude", hex: "#e1b9a1" },
            { nome: "Terracota", hex: "#b5593c" },
            { nome: "Branco", hex: "#f7f5f0" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Calça confortável para o dia a dia e para ocasiões casuais."
    },
    {
        id: "calca-clochard",
        nome: "CALÇA CLOCHARD",
        preco: "R$138,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-clochard-1.jpg",
        fotos: ["produtos/novos/calca-clochard-2.jpg", "produtos/novos/calca-clochard-3.jpg"],
        cores: [
            { nome: "Bege", hex: "#d6c2a1" },
            { nome: "Terracota", hex: "#b5593c" },
            { nome: "Vinho", hex: "#6d1f33" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Modelagem pensada para valorizar a silhueta e dar liberdade de movimento."
    },
    {
        id: "calca-mom-jeans",
        nome: "CALÇA MOM JEANS",
        preco: "R$89,90",
        categoria: "calcas",
        foto: "produtos/novos/calca-mom-jeans-1.jpg",
        fotos: ["produtos/novos/calca-mom-jeans-2.jpg", "produtos/novos/calca-mom-jeans-3.jpg"],
        cores: [
            { nome: "Jeans claro", hex: "#8fb0d6" },
            { nome: "Jeans escuro", hex: "#2f4a78" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["36", "38", "40", "42", "44"],
        descricao: "Calça de cintura alta com ótimo caimento. Combina com várias blusas."
    },

    /* ---------- VESTIDOS (só na categoria e na pesquisa) ---------- */
    {
        id: "vestido-curto-floral",
        nome: "VESTIDO CURTO FLORAL",
        preco: "R$106,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-curto-floral-1.jpg",
        fotos: ["produtos/novos/vestido-curto-floral-2.jpg", "produtos/novos/vestido-curto-floral-3.jpg"],
        cores: [
            { nome: "Off white", hex: "#eee6d6" },
            { nome: "Rosa chá", hex: "#efc9cf" },
            { nome: "Cinza", hex: "#8d8d8d" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Vestido fácil de usar, bom para o dia e para a noite."
    },
    {
        id: "vestido-longo-com-fenda",
        nome: "VESTIDO LONGO COM FENDA",
        preco: "R$130,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-longo-com-fenda-1.jpg",
        fotos: ["produtos/novos/vestido-longo-com-fenda-2.jpg", "produtos/novos/vestido-longo-com-fenda-3.jpg"],
        cores: [
            { nome: "Nude", hex: "#e1b9a1" },
            { nome: "Branco", hex: "#f7f5f0" },
            { nome: "Vermelho", hex: "#b3262e" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Vestido com caimento leve e confortável."
    },
    {
        id: "vestido-camiseiro",
        nome: "VESTIDO CAMISEIRO",
        preco: "R$139,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-camiseiro-1.jpg",
        fotos: ["produtos/novos/vestido-camiseiro-2.jpg", "produtos/novos/vestido-camiseiro-3.jpg"],
        cores: [
            { nome: "Marrom", hex: "#6b4a35" },
            { nome: "Bege", hex: "#d6c2a1" },
            { nome: "Preto", hex: "#111111" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Peça única que resolve o look em segundos."
    },
    {
        id: "vestido-tubinho",
        nome: "VESTIDO TUBINHO",
        preco: "R$90,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-tubinho-1.jpg",
        fotos: ["produtos/novos/vestido-tubinho-2.jpg", "produtos/novos/vestido-tubinho-3.jpg"],
        cores: [
            { nome: "Verde oliva", hex: "#6b6f3a" },
            { nome: "Azul marinho", hex: "#22365e" },
            { nome: "Off white", hex: "#eee6d6" },
            { nome: "Vinho", hex: "#6d1f33" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Vestido fácil de usar, bom para o dia e para a noite."
    },
    {
        id: "vestido-envelope",
        nome: "VESTIDO ENVELOPE",
        preco: "R$120,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-envelope-1.jpg",
        fotos: ["produtos/novos/vestido-envelope-2.jpg", "produtos/novos/vestido-envelope-3.jpg"],
        cores: [
            { nome: "Marrom", hex: "#6b4a35" },
            { nome: "Preto", hex: "#111111" },
            { nome: "Caramelo", hex: "#b87333" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Vestido com caimento leve e confortável."
    },
    {
        id: "vestido-gode",
        nome: "VESTIDO GODÊ",
        preco: "R$147,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-gode-1.jpg",
        fotos: ["produtos/novos/vestido-gode-2.jpg", "produtos/novos/vestido-gode-3.jpg"],
        cores: [
            { nome: "Vermelho", hex: "#b3262e" },
            { nome: "Rosa chá", hex: "#efc9cf" },
            { nome: "Verde", hex: "#3f6b4f" },
            { nome: "Rosa", hex: "#e7a3b8" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Peça única que resolve o look em segundos."
    },
    {
        id: "vestido-ciganinha",
        nome: "VESTIDO CIGANINHA",
        preco: "R$158,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-ciganinha-1.jpg",
        fotos: ["produtos/novos/vestido-ciganinha-2.jpg", "produtos/novos/vestido-ciganinha-3.jpg"],
        cores: [
            { nome: "Lilás", hex: "#9886ba" },
            { nome: "Azul marinho", hex: "#22365e" },
            { nome: "Verde oliva", hex: "#6b6f3a" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Vestido fácil de usar, bom para o dia e para a noite."
    },
    {
        id: "vestido-manga-bufante",
        nome: "VESTIDO MANGA BUFANTE",
        preco: "R$116,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-manga-bufante-1.jpg",
        fotos: ["produtos/novos/vestido-manga-bufante-2.jpg", "produtos/novos/vestido-manga-bufante-3.jpg"],
        cores: [
            { nome: "Off white", hex: "#eee6d6" },
            { nome: "Branco", hex: "#f7f5f0" },
            { nome: "Verde oliva", hex: "#6b6f3a" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Vestido com caimento leve e confortável."
    },
    {
        id: "vestido-linho-midi",
        nome: "VESTIDO LINHO MIDI",
        preco: "R$131,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-linho-midi-1.jpg",
        fotos: ["produtos/novos/vestido-linho-midi-2.jpg", "produtos/novos/vestido-linho-midi-3.jpg"],
        cores: [
            { nome: "Rosa chá", hex: "#efc9cf" },
            { nome: "Terracota", hex: "#b5593c" },
            { nome: "Off white", hex: "#eee6d6" },
            { nome: "Verde oliva", hex: "#6b6f3a" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Peça única que resolve o look em segundos."
    },
    {
        id: "vestido-regata-de-malha",
        nome: "VESTIDO REGATA DE MALHA",
        preco: "R$94,90",
        categoria: "vestidos",
        foto: "produtos/novos/vestido-regata-de-malha-1.jpg",
        fotos: ["produtos/novos/vestido-regata-de-malha-2.jpg", "produtos/novos/vestido-regata-de-malha-3.jpg"],
        cores: [
            { nome: "Bege", hex: "#d6c2a1" },
            { nome: "Nude", hex: "#e1b9a1" },
            { nome: "Branco", hex: "#f7f5f0" }
        ],
        tamanhos: ["P", "M", "G", "GG"],
        descricao: "Vestido fácil de usar, bom para o dia e para a noite."
    }
];