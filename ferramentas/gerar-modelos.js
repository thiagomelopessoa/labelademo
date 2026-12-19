/* MORENA CLEAN - desenha as modelos ilustradas (pessoas fictícias) do catálogo e do banner.
   Uso: node ferramentas/gerar-modelos.js <pasta-de-saída>
   Gera folhas .html + lista.json; gerar-modelos.ps1 fotografa as folhas e recorta em JPG. */
const fs = require("fs"), path = require("path");
const raiz = path.join(__dirname, "..");
const saida = process.argv[2];
fs.mkdirSync(saida, { recursive: true });
const CATALOGO = new Function(fs.readFileSync(path.join(raiz, "produtos.js"), "utf8") + ";return CATALOGO")();

/* ---------- cores ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const esc = (c, t) => mix(c, "#1a0f14", t), cla = (c, t) => mix(c, "#ffffff", t);
const PELES = ["#a86f4c", "#8a5638", "#c48a63", "#6f432c", "#b77c57"];
const CABELOS = ["#22140f", "#3a2117", "#1a1010", "#4d2c1b"];

/* ---------- geometria (centro x = 0) ---------- */
const n = v => +v.toFixed(1);
function curva(p) { // Catmull-Rom -> Bézier
    let d = "";
    for (let i = 0; i < p.length - 1; i++) {
        const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
        d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
    }
    return d;
}
const esp = p => p.map(([x, y]) => [-x, y]);
const PERFIL = [[205, 62], [228, 64], [258, 54], [288, 56], [320, 47], [355, 40], [395, 53], [435, 63], [475, 64], [540, 62]];
function larg(y) {
    if (y <= PERFIL[0][0]) return PERFIL[0][1];
    for (let i = 1; i < PERFIL.length; i++) if (y <= PERFIL[i][0]) {
        const [y0, a] = PERFIL[i - 1], [y1, b] = PERFIL[i], t = (y - y0) / (y1 - y0);
        return a + (b - a) * (t * t * (3 - 2 * t));
    }
    return 62;
}
const BRACO = [[61, 222], [76, 275], [84, 330], [82, 385], [74, 440]];
const bracoAte = k => curva(BRACO.slice(0, k));

/* contorno do tronco: do topo (y0) até a barra */
function lateral(y0, barra, folga) {
    const p = [];
    for (let y = y0; y < barra - 8; y += 24) p.push([larg(y) + folga * Math.min(1, (y - y0) / 90 + .25), y]);
    p.push([larg(barra) + folga, barra]);
    return p;
}
function tronco(t, costas) {
    const folga = t.folga ?? 3, barra = t.barra;
    if (["ombro", "reto", "coracao"].includes(t.gola)) {
        const y0 = t.gola === "ombro" ? 236 : 250, r = lateral(y0, barra, folga), x = r[0][0];
        const topo = t.gola === "coracao" && !costas ? `Q${x * .55} ${y0 - 22} 0 ${y0 + 8}Q${-x * .55} ${y0 - 22} ${-x} ${y0}` : `Q0 ${y0 + 6} ${-x} ${y0}`;
        return `M${-x} ${y0}${curva(esp(r))}Q0 ${barra + 7} ${r.at(-1)[0]} ${barra}${curva([...r].reverse())}${topo}Z`;
    }
    const alca = t.manga === "alca", regata = t.manga === "regata";
    const nx = alca || t.gola === "quadrado" ? 35 : t.gola === "alta" ? 16 : 29;
    const ox = alca ? 41 : regata ? 52 : 64, oy = alca ? 212 : regata ? 203 : 208;
    const prof = { v: 268, redonda: 222, quadrado: 244, alta: 196, camisa: 226, blazer: 300, transpassado: 285 }[t.gola] ?? 230;
    const r = [[ox, oy], ...(alca ? [[43, 244]] : []), ...lateral(258, barra, folga)];
    const dec = costas ? `Q0 214 ${nx} 198` :
        t.gola === "quadrado" ? `L${-nx} ${prof}L${nx} ${prof}L${nx} 198` :
        ["v", "blazer", "transpassado", "camisa"].includes(t.gola) ? `L0 ${prof}L${nx} 198` : `Q${-nx * .9} ${prof} 0 ${prof}Q${nx * .9} ${prof} ${nx} 198`;
    return `M${-nx} 198${dec}L${ox} ${oy}${curva(r)}Q0 ${barra + 7} ${-r.at(-1)[0]} ${barra}${curva(esp(r).reverse())}Z`;
}
function saia(s) {
    const y0 = s.topo ?? 350, b = s.barra, w = s.larg, m = s.reta ? [[larg(395) + 4, 395], [larg(440) + 5, 440]] : [[larg(395) + 6, 395], [66 + (w - 66) * .35, 455]];
    const [ux, uy] = m.at(-1), passos = Math.max(1, Math.round((b - uy) / 45)), meio = [];
    for (let i = 1; i < passos; i++) meio.push([ux + (w - ux) * i / passos, uy + (b - uy) * i / passos]);
    const r = [[larg(y0) + 3, y0], ...m, ...meio, [w, b]];
    return `M${-r[0][0]} ${y0}Q0 ${y0 + 5} ${r[0][0]} ${y0}${curva(r)}Q0 ${b + (s.reta ? 6 : 16)} ${-w} ${b}${curva(esp(r).reverse())}Z`;
}
const CALCAS = { // [externo no joelho, externo na barra, interno na barra, barra]
    skinny: [52, 35, 10, 852], legging: [50, 33, 11, 852], reta: [60, 54, 8, 862], mom: [68, 46, 8, 838], alfaiataria: [60, 50, 8, 858],
    wide: [80, 98, 6, 874], pantalona: [88, 116, 5, 878], flare: [53, 88, 6, 876], jogger: [70, 42, 8, 836], cargo: [72, 62, 8, 858],
    clochard: [66, 44, 8, 842], pantacourt: [84, 98, 8, 735], short: [0, 78, 8, 535], bermuda: [0, 80, 8, 640]
};
function calca(tipo, lado) {
    const [j, e, i, b] = CALCAS[tipo], q = ["clochard", "jogger", "cargo", "mom"].includes(tipo) ? 71 : 67;
    const ext = [[43, 350], [58, 395], [q, 440], ...(b > 700 ? [[Math.max(66, (q + j) / 2), 540], [j, 650]] : []), ...(b > 750 ? [[Math.max(46, (j + e) / 2 - (tipo === "flare" ? 8 : 0)), 755]] : []), [e, b]];
    const int = [[i, b], [5, (b + 480) / 2], [1, 478]];
    const d = `<path d="M0 353L43 350${curva(ext)}Q${(e + i) / 2} ${b + 6} ${i} ${b}${curva(int)}Z"/>`;
    return lado < 0 ? `<g transform="scale(-1 1)">${d}</g>` : d;
}

/* ---------- estampas ---------- */
let seq = 0;
function estampa(tipo, c, id) {
    const e = esc(c, .35), l = cla(c, .55);
    const p = (w, h, x) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${x}</pattern>`;
    const flor = (x, y, r, k) => [0, 72, 144, 216, 288].map(a => `<circle cx="${n(x + r * Math.cos(a / 57.3))}" cy="${n(y + r * Math.sin(a / 57.3))}" r="${r * .72}" fill="${k}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#f2c86b"/>`;
    const f1 = mix(c, "#c2416b", .72), f2 = mix(c, "#ffffff", .8);
    const meio = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="${e}" fill-opacity=".35"/>`;
    return {
        canelado: p(5, 10, `<path d="M1 0V10" stroke="${e}" stroke-opacity=".45" stroke-width="1.3"/><path d="M3 0V10" stroke="${l}" stroke-opacity=".5"/>`),
        tricot: p(8, 8, `<path d="M0 1L4 6L8 1" fill="none" stroke="${e}" stroke-opacity=".5" stroke-width="1.4"/>`),
        listrado: p(10, 22, `<rect width="10" height="9" fill="${cla(c, .78)}"/><path d="M0 1L5 6L10 1M0 12L5 17L10 12" fill="none" stroke="${e}" stroke-opacity=".25"/>`),
        jeans: p(4, 4, `<path d="M0 4L4 0" stroke="${l}" stroke-opacity=".4" stroke-width=".8"/>`),
        linho: p(7, 7, `<path d="M0 2H7M2 0V7" stroke="${e}" stroke-opacity=".2" stroke-width=".8"/>`),
        floral: p(44, 44, flor(12, 12, 5, f1) + flor(33, 33, 5, f2) + `<path d="M22 8q6 2 5 9M10 30q5 -3 9 2" stroke="#4c7a55" stroke-width="2" fill="none"/>`),
        renda: p(18, 18, `<circle cx="9" cy="9" r="5" fill="none" stroke="${l}" stroke-width="1.6"/><circle cx="9" cy="9" r="1.8" fill="${e}" fill-opacity=".5"/>` + meio(0, 0) + meio(18, 18) + meio(18, 0) + meio(0, 18))
    }[tipo];
}

/* ---------- a modelo vestida ---------- */
function modelo(look, o = {}) {
    const id = "m" + (++seq), m = o.m ?? 0, pele = PELES[m % PELES.length], cab = CABELOS[m % CABELOS.length], estilo = m % 3, costas = o.costas;
    let defs = "", s = "";
    const tecido = (c, tx, embaixo) => {
        const g = id + "t" + (++seq), cetim = tx === "cetim" && !embaixo;
        defs += `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="-85" x2="85" y1="0" y2="${cetim ? 90 : 20}"${cetim ? ' spreadMethod="reflect"' : ""}><stop offset="0" stop-color="${esc(c, .2)}"/><stop offset=".35" stop-color="${cla(c, cetim ? .42 : .1)}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${esc(c, .24)}"/></linearGradient>`;
        const e = estampa(tx, c, g + "p");
        if (e) defs += e;
        return { est: e ? `url(#${g}p)` : "", veste: x => `<g fill="url(#${g})" stroke="${esc(c, .42)}" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round">${x}</g>` + (e ? `<g fill="url(#${g}p)">${x}</g>` : "") };
    };
    const tr = (d, c, w = 1.4, a = .4) => `<path d="${d}" fill="none" stroke="${esc(c, .5)}" stroke-opacity="${a}" stroke-width="${w}" stroke-linecap="round"/>`;
    const par = f => f + `<g transform="scale(-1 1)">${f}</g>`;
    defs += `<linearGradient id="${id}k" gradientUnits="userSpaceOnUse" x1="-80" x2="80" y1="0" y2="0"><stop offset="0" stop-color="${esc(pele, .16)}"/><stop offset=".45" stop-color="${cla(pele, .1)}"/><stop offset="1" stop-color="${esc(pele, .2)}"/></linearGradient>`;
    const K = `url(#${id}k)`;

    // cabelo de trás
    if (!costas) s += estilo === 0 ? `<path d="M0 48C-52 46 -54 100 -54 150C-54 200 -74 240 -56 268C-30 282 -28 220 0 220C28 220 30 282 56 268C74 240 54 200 54 150C54 100 52 46 0 48Z" fill="${cab}"/>`
        : estilo === 1 ? [[-40, 92, 30], [40, 92, 30], [-52, 130, 30], [52, 130, 30], [-50, 168, 28], [50, 168, 28], [0, 66, 36], [-24, 68, 30], [24, 68, 30], [-38, 196, 22], [38, 196, 22]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${cab}"/>`).join("")
        : `<circle cx="0" cy="42" r="25" fill="${cab}"/>`;
    // pernas e pés
    s += par(`<path d="M64 435${curva([[64, 435], [62, 530], [46, 645], [47, 715], [27, 850], [27, 872]])}L13 872${curva([[13, 872], [13, 850], [8, 715], [11, 645], [2, 478]])}Z" fill="${K}"/>`);
    const sap = look.sapato || "#2b1d1c";
    s += par(costas ? `<path d="M11 852H29L30 892H10Z" fill="${sap}"/>` : `<path d="M11 862Q20 872 29 862Q37 885 34 902Q22 912 10 902Q7 885 11 862Z" fill="${sap}"/>`);
    if (look.bota) s += par(`<path d="M4 700Q28 708 51 700L47 760L34 852Q40 886 36 902Q22 912 9 902Q6 880 11 852Z" fill="${look.bota}" stroke="${esc(look.bota, .4)}" stroke-opacity=".6"/>` + tr("M14 780Q26 788 42 780M14 820Q24 828 36 820", look.bota, 1.5, .4));
    // tronco, pescoço e braços
    const corpo = lateral(205, 478, 0);
    s += `<path d="M-15 160V188Q-18 200 -62 208${curva(esp(corpo))}L64 478${curva([...corpo].reverse())}Q18 200 15 188V160Z" fill="${K}"/>`;
    s += par(`<path d="M61 222${bracoAte(5)}" fill="none" stroke="${pele}" stroke-width="21" stroke-linecap="round"/><ellipse cx="72" cy="452" rx="9" ry="17" fill="${pele}" transform="rotate(8 72 452)"/>`);
    if (!costas) s += tr("M-34 214Q-18 218 -6 212M34 214Q18 218 6 212", pele, 1.4, .35);

    const baixo = b => {
        const t = tecido(b.cor, b.tx, true);
        if (b.saia) {
            const w = b.larg, B = b.barra;
            s += t.veste(`<path d="${saia(b)}"/>`);
            if (b.reta) s += tr(`M-40 400Q-20 408 0 402M42 ${B - 30}Q20 ${B - 24} 4 ${B - 30}`, b.cor, 1.3, .25);
            else for (const i of [-3, -1.4, 1.2, 2.8]) s += tr(`M${i * 13} 440Q${i * 17} ${(B + 440) / 2} ${n(i * w / 3.7)} ${B + 4}`, b.cor, 1.5, .34);
            if (b.fenda && !costas) s += `<path d="M22 ${B + 10}L34 560Q48 ${(B + 560) / 2} 52 ${B + 8}Z" fill="${K}"/>` + tr(`M22 ${B + 8}L34 560L52 ${B + 3}`, b.cor, 1.5, .5);
            if (b.babado) s += t.veste(`<path d="M${-w} ${B - 24}Q0 ${B - 12} ${w} ${B - 24}L${w + 10} ${B + 8}${`q${-(w + 10) / 8} 14 ${-(w + 10) / 4} 0`.repeat(8)}Z"/>`);
            if (b.costuraCentro && !costas) s += tr(`M0 356V${B}`, b.cor, 1.3, .4);
        } else {
            const [, e, i, B] = CALCAS[b.calca], meio = (e + i) / 2, jeans = b.tx === "jeans";
            s += t.veste(calca(b.calca, -1) + calca(b.calca, 1));
            if (["alfaiataria", "wide", "pantalona", "pantacourt", "clochard", "short"].includes(b.calca)) s += par(tr(`M34 385Q38 480 ${meio} ${B}`, b.cor, 1.5, .42));
            if (jeans) s += par(costas ? `<path d="M16 412H48V446L32 456L16 446Z" fill="none" stroke="#d9a860" stroke-width="1.5" stroke-dasharray="4 2"/>` : `<path d="M18 364Q22 388 54 390" fill="none" stroke="#d9a860" stroke-width="1.5" stroke-dasharray="4 2"/>`);
            if (b.calca === "cargo") s += par(`<path d="M44 580H74V632H44ZM44 580H74V594H44Z" fill="${mix(b.cor, "#000000", .1)}" stroke="${esc(b.cor, .45)}" stroke-opacity=".6"/>`);
            if (b.calca === "jogger") s += par(`<path d="M8 822H43V838H8Z" fill="${esc(b.cor, .2)}"/>`);
            if (!costas) s += tr("M0 364V440", b.cor, 1.4, .4);
            s += tr("M0 440V478", b.cor, 1.6, .5);
            if (b.calca === "clochard") { s += t.veste(`<path d="M-50 336Q0 346 50 336L44 360Q0 366 -44 360Z"/>`); for (let k = -4; k <= 4; k++) s += tr(`M${k * 10} 340L${k * 9} 376`, b.cor, 1.4, .45); }
        }
        if (!b.semCos) s += `<path d="M-43 350Q0 356 43 350L45 363Q0 369 -45 363Z" fill="${esc(b.cor, .12)}" stroke="${esc(b.cor, .42)}" stroke-opacity=".4"/>`;
        if (b.tx === "jeans" && !costas) s += `<circle cx="0" cy="360" r="3.4" fill="#d9a860"/>`;
        if (b.calca === "jogger" && !costas) s += `<path d="M-4 362L-9 402M4 362L10 398" stroke="${cla(b.cor, .7)}" stroke-width="2.4" stroke-linecap="round"/>`;
        if (b.cinto) s += `<path d="M-44 351Q0 357 44 351L46 364Q0 370 -46 364Z" fill="${b.cinto}"/>` + (costas ? "" : `<rect x="-9" y="353" width="18" height="15" rx="3" fill="none" stroke="#d9a860" stroke-width="2.6"/>`);
    };

    const cima = t => {
        const f = tecido(t.cor, t.tx), B = t.barra, L = larg(B), linha = esc(t.cor, .42), tom = mix(t.cor, "#1a0f14", .1);
        const manga = (k, w) => {
            const d = `<path d="M60 220${bracoAte(k)}" fill="none" `;
            return d + `stroke="${linha}" stroke-opacity=".55" stroke-width="${w + 2}"/>` + d + `stroke="${tom}" stroke-width="${w}"/>` + (f.est ? d + `stroke="${f.est}" stroke-width="${w}"/>` : "");
        };
        const lm = t.mangaLarga ?? 29;
        // cabeça da manga: une a manga ao ombro
        const ombro = w => { const x = 66 + w / 2, d = `<path d="M46 202L62 206Q${x - 3} 211 ${x + 1} 243L62 266L46 250Z" `; return d + `fill="${tom}"/>` + (f.est ? d + `fill="${f.est}"/>` : "") + tr(`M62 206Q${x - 3} 211 ${x + 1} 243`, t.cor, 1.2, .5); };
        if (t.manga === "longa") s += par(manga(5, lm) + ombro(lm) + tr(`M${74 - lm / 2} 428L${75 + lm / 2} 432`, t.cor, 2, .5));
        if (t.manga === "curta") s += par(manga(2, 32) + ombro(32));
        if (t.manga === "bufante") s += par(f.veste(`<path d="M50 208C80 188 112 226 104 268C100 290 82 298 66 290C58 270 52 240 50 208Z"/>`) + tr("M64 214Q84 240 78 288M74 210Q98 240 90 286M58 222Q68 250 68 284", t.cor, 1.5, .4));
        s += f.veste(`<path d="${tronco(t, costas)}"/>`);
        if (t.alcinha) s += par(`<path d="M36 252Q40 225 34 203" fill="none" stroke="${tom}" stroke-width="4"/>`);
        if (t.gola === "ombro") s += f.veste(`<path d="M-88 238Q0 220 88 238L92 272${"q-11.5 13 -23 0".repeat(8)}Z"/>`) + [-60, -38, -14, 12, 36, 62].map(x => tr(`M${x} 236L${n(x * 1.04)} 270`, t.cor, 1.3, .35)).join("");
        if (t.gola === "alta") s += f.veste(`<path d="M-17 172Q0 177 17 172L20 202Q0 209 -20 202Z"/>`);
        if (t.gola === "camisa") s += costas ? f.veste(`<path d="M-27 190Q0 178 27 190L31 206Q0 196 -31 206Z"/>`) : par(f.veste(`<path d="M27 188L2 228L24 240L38 203Z"/>`));
        if (t.gola === "blazer") s += costas ? f.veste(`<path d="M-27 192Q0 182 27 192L31 208Q0 200 -31 208Z"/>`) : par(f.veste(`<path d="M28 194L0 302L34 262L26 250L44 244L40 204Z"/>`));
        if (t.gola === "transpassado" && !costas) s += tr("M28 200L-34 340", t.cor, 2, .55);
        if (t.gola === "v" && !costas) s += tr("M-29 199L0 268L29 199", t.cor, 2.4, .35);
        if (!t.liso) s += tr("M-46 300Q-30 316 -14 312M44 290Q32 306 18 306", t.cor, 1.4, .3) + (B > 400 ? tr(`M-38 360Q-30 390 -36 ${B - 6}M32 362Q26 392 30 ${B - 6}`, t.cor, 1.4, .3) : "");
        if (t.drapeado && !costas) s += tr("M-30 284Q0 312 30 284M-40 296Q0 338 40 296", t.cor, 1.8, .35);
        if (t.corset) s += tr(`M-22 252Q-16 300 -20 ${B}M22 252Q16 300 20 ${B}`, t.cor, 1.8, .45);
        if (t.botoes && !costas) {
            s += tr(`M0 ${t.botoes[0] - 12}V${B + 2}`, t.cor, 1.4, .5);
            for (let y = t.botoes[0]; y < B - 6; y += t.botoes[1]) s += `<circle cx="0" cy="${y}" r="${t.botao || 3.2}" fill="${t.corBotao || cla(t.cor, .6)}" stroke="${esc(t.cor, .5)}" stroke-width=".8"/>`;
        }
        if (t.bolsos && !costas) s += par(f.veste(`<path d="M18 ${t.bolsos}H48V${t.bolsos + 12}H18Z"/>`));
        if (t.elastico) s += f.veste(`<path d="M${-L - 4} ${B - 12}Q0 ${B - 4} ${L + 4} ${B - 12}V${B + 2}Q0 ${B + 10} ${-L - 4} ${B + 2}Z"/>`);
        if (t.no && !costas) s += f.veste(`<path d="M-4 ${B}L-20 ${B + 44}L-6 ${B + 40}L2 ${B}ZM4 ${B}L14 ${B + 50}L26 ${B + 40}L6 ${B - 2}Z"/><path d="M0 ${B - 8}C-30 ${B - 26} -34 ${B + 8} 0 ${B}C34 ${B + 8} 30 ${B - 26} 0 ${B - 8}Z"/>`);
        if (t.babado) s += f.veste(`<path d="M${-L - 3} ${B - 10}Q0 ${B - 2} ${L + 3} ${B - 10}L${L + 20} ${B + 22}${`q${-(L + 20) / 8} 14 ${-(L + 20) / 4} 0`.repeat(8)}Z"/>`);
        if (t.capuz) s += f.veste(costas ? `<path d="M-36 196Q0 180 36 196Q30 262 0 266Q-30 262 -36 196Z"/>` : `<path d="M-34 188Q-44 206 -28 222Q0 238 28 222Q44 206 34 188Q20 216 0 216Q-20 216 -34 188Z"/>`) + (costas ? "" : `<path d="M-9 226V262M9 226V258" stroke="${cla(t.cor, .7)}" stroke-width="2.4"/>`);
        if (costas && t.ziper) s += tr("M0 210V350", t.cor, 1.6, .5);
    };
    if (look.baixoPorCima) { cima(look.cima); baixo(look.baixo); } else { baixo(look.baixo); cima(look.cima); }
    if (look.faixa) s += `<path d="M-43 342Q0 350 43 342L45 362Q0 369 -45 362Z" fill="${look.faixa}"/>` + (costas ? "" : `<path d="M20 352L34 420L22 424L14 356ZM24 350L52 408L42 416L16 356Z" fill="${look.faixa}" stroke="${esc(look.faixa, .4)}" stroke-opacity=".5"/>`);

    // cabeça
    if (costas) {
        s += `<circle cx="0" cy="62" r="25" fill="${cab}"/><ellipse cx="0" cy="116" rx="38" ry="50" fill="${cab}"/><path d="M-24 150Q0 176 24 150Q16 172 0 174Q-16 172 -24 150Z" fill="${cab}"/>` + `<path d="M-30 100Q-10 78 0 76M30 100Q10 78 0 76M-28 130Q-12 100 0 84M28 130Q12 100 0 84" fill="none" stroke="#8a5a40" stroke-opacity=".6" stroke-width="1.5"/>`;
    } else {
        s += `<path d="M-15 160Q0 180 15 160L15 176Q0 190 -15 172Z" fill="${esc(pele, .3)}" fill-opacity=".5"/>`;
        s += `<path d="M0 66C28 66 37 90 36 116C35 146 16 170 0 170C-16 170 -35 146 -36 116C-37 90 -28 66 0 66Z" fill="${K}"/>`;
        s += `<g fill="none" stroke="${esc(cab, .1)}" stroke-linecap="round"><path d="M-25 104Q-16 97 -8 102M8 102Q16 97 25 104" stroke-width="2.6"/><path d="M-24 116Q-16 122 -8 116M8 116Q16 122 24 116" stroke-width="2.2"/><path d="M-24 116L-28 114M24 116L28 114" stroke-width="1.8"/></g>`;
        s += tr("M2 112Q6 130 2 135Q-2 137 -5 134", pele, 1.8, .55);
        s += `<path d="M-11 149Q-5 144 0 147Q5 144 11 149Q0 160 -11 149Z" fill="${mix(pele, "#b3344c", .6)}"/>` + tr("M-11 149Q0 151 11 149", pele, 1, .9);
        s += par(`<ellipse cx="22" cy="134" rx="8" ry="5" fill="#d9655a" fill-opacity=".18"/><circle cx="37" cy="136" r="4" fill="#d9a860"/>`);
        s += estilo === 1 ? `<path d="M-40 110C-42 78 -24 60 0 60C24 60 42 78 40 110C32 92 20 84 0 84C-20 84 -32 92 -40 110Z" fill="${cab}"/>` : `<path d="M-40 124C-44 80 -26 56 4 58C30 58 44 82 40 124C36 100 26 86 -4 78C-20 88 -34 98 -40 124Z" fill="${cab}"/>`;
    }
    return `<defs>${defs}</defs>${s}`;
}

/* ---------- look de cada peça ---------- */
const PRETO = "#2a2526", JEANS = "#5f80ad";
function look(id, c) {
    const clara = ["#eee6d6", "#f7f5f0", "#d6c2a1"].includes(c), base = clara ? "#6b4a35" : "#e9dfd2";
    const C = (o, b, extra = {}) => ({ cima: { cor: c, barra: 330, manga: "regata", gola: "redonda", ...o }, baixo: b || { calca: "alfaiataria", cor: base }, ...extra });
    const larga = { calca: "wide", cor: base };
    const P = (tipo, o = {}) => ({ cima: { cor: clara ? "#8a6f9e" : "#fbf7f1", barra: 352, manga: "regata", gola: "quadrado" }, baixo: { calca: tipo, cor: c, ...o }, baixoPorCima: true });
    const V = (o, s, tx, extra = {}) => ({ cima: { cor: c, barra: 362, gola: "redonda", manga: "regata", tx, ...o }, baixo: { saia: 1, cor: c, tx, semCos: 1, topo: 352, barra: 690, larg: 88, ...s }, ...extra });
    const T = {
        // dez peças de destaque (inventadas)
        "short": { ...P("short", { cinto: "#4a2f22" }), sapato: "#8a5a3c" },
        "croped": C({ manga: "bufante", gola: "quadrado", barra: 335 }, { calca: "mom", cor: JEANS, tx: "jeans" }),
        "conjunto-saia": C({ barra: 345, manga: "curta", gola: "v", folga: 4 }, { saia: 1, cor: c, barra: 700, larg: 104, babado: 1 }),
        "conjunto-botao": C({ barra: 400, folga: 7, manga: "curta", gola: "camisa", botoes: [248, 30], botao: 4.5, corBotao: "#fbf7f1" }, { saia: 1, cor: c, barra: 600, larg: 84, costuraCentro: 1 }),
        "camisa": C({ barra: 440, folga: 11, manga: "longa", mangaLarga: 33, gola: "camisa", botoes: [248, 30], tx: "linho" }),
        "conjunto-tomara": C({ barra: 345, gola: "reto", liso: 1, elastico: 1 }, { calca: "pantalona", cor: c }),
        "conjunto-bermudao": C({ barra: 338, gola: "redonda", manga: "regata", tx: "canelado" }, { calca: "bermuda", cor: "#efe3d0", cinto: "#6b4a35" }),
        "colete": C({ barra: 415, folga: 6, gola: "v", botoes: [284, 30], botao: 4.5, corBotao: "#4a2f22", bolsos: 372 }, { calca: "alfaiataria", cor: "#5a4034" }),
        "conjunto-corset": C({ barra: 372, gola: "coracao", alcinha: 1, corset: 1, liso: 1 }, { calca: "wide", cor: c }),
        "conjunto-bota": C({ barra: 340, manga: "longa", gola: "alta", tx: "canelado" }, { saia: 1, cor: "#6b4a35", barra: 545, larg: 76 }, { bota: "#3a2620" }),
        "conjunto-alfaiataria": C({ barra: 445, folga: 9, manga: "longa", gola: "blazer", botoes: [318, 40], botao: 5, bolsos: 398 }, { calca: "short", cor: c }),
        "conjunto-linho-camisa-e-short": C({ barra: 435, folga: 11, manga: "curta", gola: "camisa", botoes: [248, 30], tx: "linho" }, { calca: "short", cor: c, tx: "linho" }),
        "conjunto-canelado-cropped-e-calca": C({ manga: "alca", gola: "quadrado", tx: "canelado" }, { calca: "flare", cor: c, tx: "canelado" }),
        "conjunto-tricot-blusa-e-saia": C({ barra: 385, folga: 8, manga: "longa", tx: "tricot", elastico: 1 }, { saia: 1, cor: c, tx: "tricot", barra: 680, larg: 76 }),
        "conjunto-colete-e-saia-midi": C({ barra: 400, folga: 5, gola: "v", botoes: [282, 28], botao: 4 }, { saia: 1, cor: c, barra: 700, larg: 92 }),
        "conjunto-pantacourt": C({ barra: 340, manga: "curta", gola: "v", folga: 5 }, { calca: "pantacourt", cor: c }),
        "conjunto-moletom-cropped": C({ barra: 348, folga: 13, manga: "longa", mangaLarga: 36, capuz: 1, elastico: 1 }, { calca: "jogger", cor: c }, { sapato: "#f4efe9" }),
        "conjunto-fitness-top-e-legging": C({ barra: 336, gola: "quadrado", liso: 1, elastico: 1 }, { calca: "legging", cor: c }, { sapato: "#f4efe9" }),
        "conjunto-blazer-e-saia": C({ barra: 440, folga: 9, manga: "longa", gola: "blazer", botoes: [318, 40], botao: 5, bolsos: 396 }, { saia: 1, cor: c, barra: 560, larg: 70, reta: 1 }),
        "conjunto-cetim-camisa-e-calca": C({ barra: 440, folga: 11, manga: "longa", gola: "camisa", botoes: [248, 30], tx: "cetim" }, { calca: "wide", cor: c, tx: "cetim" }),
        "conjunto-estampado-saia-e-top": C({ barra: 338, gola: "coracao", alcinha: 1, tx: "floral" }, { saia: 1, cor: c, tx: "floral", barra: 690, larg: 102 }),
        "cropped-canelado-alca": C({ manga: "alca", tx: "canelado" }, larga),
        "cropped-manga-longa": C({ manga: "longa", barra: 335 }, larga),
        "cropped-renda": C({ manga: "alca", gola: "quadrado", tx: "renda", barra: 338 }, larga),
        "cropped-amarracao": C({ manga: "curta", gola: "v", no: 1 }, larga),
        "cropped-tricot-listrado": C({ manga: "curta", tx: "listrado", elastico: 1, barra: 342, folga: 6 }, larga),
        "cropped-jeans": C({ gola: "coracao", alcinha: 1, corset: 1, tx: "jeans", barra: 338, botoes: [276, 22], corBotao: "#d9a860" }, larga),
        "cropped-gola-alta": C({ gola: "alta", tx: "canelado", barra: 335 }, larga),
        "cropped-decote-quadrado": C({ manga: "curta", gola: "quadrado", barra: 335 }, larga),
        "cropped-malha-basico": C({ manga: "curta", barra: 338, folga: 6 }, { calca: "mom", cor: JEANS, tx: "jeans" }),
        "cropped-babado": C({ gola: "reto", alcinha: 1, babado: 1, barra: 322 }, larga),
        "blusa-cetim-manga-longa": C({ barra: 430, folga: 11, manga: "longa", mangaLarga: 34, gola: "v", tx: "cetim" }),
        "blusa-manga-bufante": C({ barra: 415, folga: 8, manga: "bufante", gola: "quadrado" }),
        "blusa-viscose-estampada": C({ barra: 430, folga: 11, manga: "curta", gola: "v", tx: "floral" }),
        "blusa-gola-alta": C({ barra: 420, folga: 5, manga: "longa", gola: "alta", tx: "canelado" }),
        "blusa-tricot": C({ barra: 425, folga: 12, manga: "longa", mangaLarga: 36, tx: "tricot", elastico: 1 }),
        "blusa-cetim-decote-v": C({ barra: 420, folga: 8, manga: "alca", gola: "v", tx: "cetim", drapeado: 1 }),
        "blusa-camiseta-basica": C({ barra: 430, folga: 9, manga: "curta" }, { calca: "reta", cor: JEANS, tx: "jeans" }),
        "blusa-ciganinha": C({ barra: 415, folga: 9, gola: "ombro" }),
        "blusa-regata-canelada": C({ barra: 420, folga: 4, tx: "canelado" }),
        "blusa-social-feminina": C({ barra: 440, folga: 9, manga: "longa", gola: "camisa", botoes: [248, 30] }),
        "blusa-tunica": C({ barra: 520, folga: 18, manga: "longa", mangaLarga: 36, gola: "v" }, { calca: "skinny", cor: PRETO }),
        "calca-wide-leg": P("wide"), "calca-jeans-reta": P("reta", { tx: "jeans" }), "calca-jeans-skinny": P("skinny", { tx: "jeans" }),
        "calca-alfaiataria": P("alfaiataria", { cinto: "#4a2f22" }), "calca-pantalona": P("pantalona"), "calca-legging": P("legging"),
        "calca-cargo": P("cargo"), "calca-jogger": P("jogger"), "calca-flare": P("flare"), "calca-clochard": P("clochard"), "calca-mom-jeans": P("mom", { tx: "jeans" }),
        "vestido-midi-canelado": V({ manga: "alca", gola: "quadrado" }, { reta: 1, barra: 700, larg: 62 }, "canelado"),
        "vestido-curto-floral": V({ manga: "curta", gola: "v" }, { barra: 570, larg: 98, babado: 1 }, "floral"),
        "vestido-longo-com-fenda": V({ manga: "alca", gola: "v" }, { barra: 845, larg: 100, fenda: 1 }),
        "vestido-camiseiro": V({ manga: "curta", gola: "camisa", botoes: [248, 28] }, { barra: 640, larg: 86, costuraCentro: 1 }, "", { faixa: esc(c, .25) }),
        "vestido-tubinho": V({ ziper: 1 }, { reta: 1, barra: 620, larg: 60 }),
        "vestido-envelope": V({ manga: "curta", gola: "transpassado" }, { barra: 675, larg: 92, fenda: 1 }, "", { faixa: esc(c, .22) }),
        "vestido-gode": V({ gola: "quadrado" }, { barra: 620, larg: 134 }),
        "vestido-ciganinha": V({ gola: "ombro" }, { barra: 660, larg: 102, babado: 1 }),
        "vestido-manga-bufante": V({ manga: "bufante", gola: "quadrado" }, { barra: 610, larg: 98 }),
        "vestido-linho-midi": V({ gola: "v", botoes: [282, 26] }, { barra: 715, larg: 94, costuraCentro: 1 }, "linho"),
        "vestido-regata-de-malha": V({}, { barra: 640, larg: 72 })
    };
    if (!T[id]) throw new Error("peça sem look: " + id);
    return T[id];
}

/* ---------- cenas ---------- */
function foto(id, cor, vista, m) {
    const g = "f" + (++seq), tipo = id.split("-")[0];
    const vb = vista === "detalhe" ? (tipo === "calca" ? [-100, 325, 200, 250] : tipo === "vestido" ? [-112, 190, 224, 280] : [-100, 188, 200, 250])
        : tipo === "calca" ? [-252, 288, 504, 630] : ["blusa", "cropped", "croped", "camisa", "colete"].includes(tipo) ? [-196, 28, 392, 490] : [-358, 24, 716, 895];
    const [x, y, w, h] = vb, f1 = mix(cla(cor, .78), "#f4ebe2", .55), f2 = mix(cla(cor, .5), "#e0d0c4", .6);
    return `<svg width="600" height="750" viewBox="${vb.join(" ")}"><defs><linearGradient id="${g}" x2="0" y2="1"><stop offset="0" stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>${vista === "detalhe" ? "" : `<path d="M-165 960V250A165 165 0 0 1 165 250V960Z" fill="#fff" fill-opacity=".38"/><ellipse cx="0" cy="904" rx="120" ry="11" fill="#3a2320" fill-opacity=".16"/>`}${modelo(look(id, cor), { costas: vista === "costas", m })}</svg>`;
}
function planta(x, y, e, c) {
    return `<g transform="translate(${x} ${y}) scale(${e})">${[-32, -20, -9, 3, 14, 25, 37].map((a, i) => { const t = 400 + i % 3 * 24; return `<g transform="rotate(${a})"><path d="M0 0Q6 -150 0 -300" stroke="${esc(c, .25)}" stroke-width="3" fill="none"/><path d="M0 -${t}Q26 -320 8 -220Q-14 -250 -10 -320Q-8 -370 0 -${t}Z" fill="${c}"/></g>`; }).join("")}<path d="M-36 -10H36L26 110H-26Z" fill="${esc(c, .4)}"/></g>`;
}
function banner(a, b, c, trio, texto) {
    const g = "h" + (++seq);
    return `<svg width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="${g}" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#${g})"/><rect y="880" width="1600" height="120" fill="${esc(b, .22)}"/><path d="M480 880V400A320 320 0 0 1 1120 400V880Z" fill="${c}" fill-opacity=".5"/><path d="M505 880V402A295 295 0 0 1 1095 402V880" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>${planta(250, 800, .95, c)}${planta(1370, 800, .95, c)}${texto ? `<text x="800" y="225" text-anchor="middle" font-family="Georgia,serif" font-size="150" letter-spacing="8" fill="#fbeee0" fill-opacity=".92">MORENA CLEAN</text>` : ""}${trio.map(([id, cor, m], i) => `<g transform="translate(${[580, 800, 1020][i]} ${[128, 108, 128][i] + (texto ? 130 : 0)}) scale(${texto ? .8 : .93})"><ellipse cx="0" cy="904" rx="90" ry="10" fill="#200f14" fill-opacity=".25"/>${modelo(look(id, cor), { m })}</g>`).join("")}</svg>`;
}

const DESTAQUES = {
    "short": "#b5593c", "croped": "#d9a441", "conjunto-saia": "#2f6f6a", "conjunto-botao": "#7fa3c7", "camisa": "#9fb8a0",
    "conjunto-tomara": "#e08573", "conjunto-bermudao": "#8a6f9e", "colete": "#c9963f", "conjunto-corset": "#6d1f33", "conjunto-bota": "#eee6d6"
};
const lista = [], fotos = [];
const add = (arq, svg) => { lista.push(arq); fotos.push(svg); };
CATALOGO.forEach((p, i) => {
    if (DESTAQUES[p.id]) return add(p.foto, foto(p.id, DESTAQUES[p.id], "frente", i));
    if (!p.foto.startsWith("produtos/novos/")) return;
    [p.foto, ...p.fotos].forEach((f, k) => add(f, foto(p.id, p.cores[k % p.cores.length].hex, ["frente", "costas", "detalhe"][k], i)));
    p.cores.forEach(c => c.foto && add(c.foto, foto(p.id, c.hex, "frente", i)));
});
const pagina = x => `<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;display:flex;flex-wrap:wrap;line-height:0}svg{display:block}</style>${x}`;
const folhas = [];
for (let i = 0; i < fotos.length; i += 20) {
    const nome = "folha" + folhas.length;
    fs.writeFileSync(path.join(saida, nome + ".html"), pagina(fotos.slice(i, i + 20).join("")));
    folhas.push({ nome, w: 3000, h: 3000, cols: 5, cw: 600, ch: 750, arquivos: lista.slice(i, i + 20) });
}
const banners = [ // só a tela de login usa; o slide principal usa imagens/slide-*
    banner("#c9a58b", "#8f6650", "#ecd7c4", [["conjunto-estampado-saia-e-top", "#eee6d6", 1], ["conjunto-cetim-camisa-e-calca", "#6d1f33", 2], ["conjunto-blazer-e-saia", "#3f6b4f", 0]])
];
fs.writeFileSync(path.join(saida, "banner.html"), pagina(banners.join("")));
folhas.push({ nome: "banner", w: 1600, h: 1000, cols: 1, cw: 1600, ch: 1000, arquivos: ["imagens/modelos-3.jpg"] });
fs.writeFileSync(path.join(saida, "lista.json"), JSON.stringify(folhas));
console.log(lista.length + " fotos de peças + 1 imagem do login");
