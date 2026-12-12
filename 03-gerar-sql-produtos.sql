/* =====================================================
   Gera o arquivo 02-produtos.sql a partir do produtos.js

   COMO USAR (quando você adicionar ou mudar peças/preços no produtos.js):
   1. Abra este arquivo no VS Code e rode com F8 (Node.js Exec),
      ou no terminal:  node gerar-sql-produtos.js
   2. Abra o 02-produtos.sql que foi criado, copie tudo e rode
      no SQL Editor do Supabase.

   Este arquivo deve ficar na pasta "supabase", ao lado do 02-produtos.sql,
   e o produtos.js deve estar na pasta de cima (a raiz do site).
   ===================================================== */

const fs = require("fs");
const path = require("path");

const arquivoCatalogo = path.join(__dirname, "..", "produtos.js");
const arquivoSaida = path.join(__dirname, "02-produtos.sql");

const codigo = fs.readFileSync(arquivoCatalogo, "utf8");
const CATALOGO = new Function(codigo + "\n; return CATALOGO;")();

const texto = (valor) => "'" + String(valor).replace(/'/g, "''") + "'";

const precoParaNumero = (precoTexto) => {
    const numero = parseFloat(String(precoTexto).replace(/[^\d,]/g, "").replace(",", "."));
    if (Number.isNaN(numero)) throw new Error("Preço inválido: " + precoTexto);
    return numero.toFixed(2);
};

const ids = new Set();
const nomes = new Set();
const linhas = CATALOGO.map((peca) => {
    const nome = peca.nome.trim();
    if (ids.has(peca.id)) throw new Error("ID repetido no produtos.js: " + peca.id);
    if (nomes.has(nome)) throw new Error("Nome repetido no produtos.js: " + nome);
    ids.add(peca.id);
    nomes.add(nome);
    return `    (${texto(peca.id)}, ${texto(nome)}, ${texto(peca.categoria)}, ${precoParaNumero(peca.preco)})`;
});

const sql = `-- Gerado automaticamente por gerar-sql-produtos.js a partir do produtos.js
-- Cole no SQL Editor do Supabase e clique em RUN. Pode rodar quantas vezes quiser.
-- (não mexe em "ativo" nem no estoque das peças que já existem)

insert into public.produtos (id, nome, categoria, preco) values
${linhas.join(",\n")}
on conflict (id) do update set
    nome = excluded.nome,
    categoria = excluded.categoria,
    preco = excluded.preco;
`;

fs.writeFileSync(arquivoSaida, sql, "utf8");
console.log(`Pronto! ${CATALOGO.length} peças em ${arquivoSaida}`);