/* =====================================================
   CATÁLOGO DE PRODUTOS  (edite aqui: cores, tamanhos, fotos)
   -----------------------------------------------------
   id        -> nome curto usado no link (sem espaço, sem acento)
   nome      -> IGUAL ao que está no <h3> do card
   fotos     -> OPCIONAL: outras fotos da peça (lista de caminhos)
   cores     -> OPCIONAL: [] se a peça não tem opção de cor
                exemplo: { nome: "Preto", hex: "#111111", foto: "produtos/short-preto.jpg" }
                (a "foto" da cor é opcional: se tiver, aparece ao escolher a cor)
   tamanhos  -> OPCIONAL: [] se a peça não tem tamanho
   descricao -> OPCIONAL: texto que aparece na página da peça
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
        descricao: ""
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
        descricao: ""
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
        descricao: ""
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
        descricao: ""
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
        descricao: ""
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
        descricao: ""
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
        descricao: ""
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
        descricao: ""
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
        descricao: ""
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
        descricao: ""
    }
];