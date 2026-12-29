// Geometria compartilhada: a palavra NEXO e o mapa de habilidades usam os MESMOS 23 pontos.
// Usado pela página (app.js) e pelo montar.mjs, que grava as figuras paradas no HTML.

// id, rótulo, letra (x,y em unidades, letra com 10 de altura), mapa (0..1), lado do rótulo
export const PONTOS = [
  // N
  ["contagem", "Contagem", "N", 0, 10, .03, .47, "b"],
  ["adicao", "Adição", "N", 0, 0, .13, .27, "c"],
  ["multiplicacao", "Multiplicação", "N", 7, 10, .27, .13, "c"],
  ["potencias", "Potências", "N", 7, 0, .45, .05, "c"],
  // E
  ["sistema", "Sistema decimal", "E", 0, 0, .10, .88, "b"],
  ["decimais", "Decimais", "E", 0, 5, .33, .84, "b"],
  ["operar", "Contas com decimais", "E", 0, 10, .53, .95, "b"],
  ["subtracao", "Subtração", "E", 5.8, 0, .15, .66, "b"],
  ["medidas", "Medidas", "E", 5, 5, .39, .66, "c"],
  ["media", "Média", "E", 5.8, 10, .74, .92, "b"],
  // X (o cruzamento é Frações)
  ["divisao", "Divisão", "X", 0, 0, .29, .43, "c"],
  ["comparar", "Comparar frações", "X", 7.4, 10, .60, .56, "b"],
  ["equivalentes", "Frações equivalentes", "X", 7.4, 0, .61, .29, "c"],
  ["somar", "Somar frações", "X", 0, 10, .43, .24, "c"],
  ["fracoes", "Frações", "X", 3.7, 5, .46, .43, "b"],
  // O (8 pontos numa volta)
  ["proporcao", "Proporção", "O", 0, 0, .86, .25, "c"],
  ["porcentagem", "Porcentagem", "O", 0, 0, .95, .44, "b"],
  ["graficos", "Gráficos", "O", 0, 0, .93, .72, "b"],
  ["perimetro", "Perímetro", "O", 0, 0, .56, .75, "b"],
  ["area", "Área", "O", 0, 0, .75, .70, "b"],
  ["multiplos", "Múltiplos", "O", 0, 0, .62, .10, "c"],
  ["divisores", "Divisores", "O", 0, 0, .78, .08, "c"],
  ["razao", "Razão", "O", 0, 0, .75, .43, "b"],
].map(([id, nome, letra, lx, ly, mx, my, lado]) => ({ id, nome, letra, lx, ly, mx, my, lado }));

const RAIO_O = 5;
PONTOS.filter((p) => p.letra === "O").forEach((p, i) => {
  const a = -Math.PI / 2 + Math.PI / 8 + (i * Math.PI) / 4;
  p.lx = RAIO_O + Math.cos(a) * RAIO_O * 1.03;
  p.ly = 5 + Math.sin(a) * RAIO_O * 1.08;
});
export const INDICE = Object.fromEntries(PONTOS.map((p, i) => [p.id, i]));

// [a, b, tipo]: "l" existe na letra e no mapa; "s" só na letra; "m" só no mapa
export const LIGACOES = [
  ["contagem", "adicao", "l"], ["adicao", "multiplicacao", "l"], ["multiplicacao", "potencias", "l"],
  ["sistema", "decimais", "l"], ["decimais", "operar", "l"], ["sistema", "subtracao", "l"], ["decimais", "medidas", "l"], ["operar", "media", "l"],
  ["fracoes", "divisao", "l"], ["fracoes", "comparar", "l"], ["fracoes", "equivalentes", "l"], ["fracoes", "somar", "l"],
  ["proporcao", "porcentagem", "l"], ["porcentagem", "graficos", "l"], ["graficos", "perimetro", "s"], ["perimetro", "area", "l"],
  ["area", "multiplos", "s"], ["multiplos", "divisores", "l"], ["divisores", "razao", "s"], ["razao", "proporcao", "l"],
  ["contagem", "subtracao", "m"], ["contagem", "sistema", "m"], ["multiplicacao", "divisao", "m"], ["subtracao", "divisao", "m"],
  ["multiplicacao", "multiplos", "m"], ["divisores", "equivalentes", "m"], ["equivalentes", "razao", "m"], ["comparar", "razao", "m"],
  ["medidas", "perimetro", "m"], ["graficos", "media", "m"], ["area", "graficos", "m"], ["fracoes", "medidas", "m"],
].map(([a, b, tipo]) => ({ a: INDICE[a], b: INDICE[b], tipo }));

// o caminho sugerido, da base até a dificuldade observada
export const TRILHA = ["divisao", "fracoes", "equivalentes", "razao", "proporcao", "porcentagem"];
export const POS_TRILHA = { divisao: [.08, .84], fracoes: [.33, .70], equivalentes: [.48, .60], razao: [.63, .47], proporcao: [.78, .37], porcentagem: [.90, .20] };

// estados de evidência: 0 insuficiente, 1 dificuldade inicial, 2 mista, 3 consistente
export const ESTADOS = ["Evidência insuficiente", "Dificuldade inicial", "Evidência mista", "Evidência consistente"];
export const FATIA = [0, .25, .5, 1];
const antes = { contagem: 3, adicao: 3, multiplicacao: 2, potencias: 0, sistema: 3, decimais: 2, operar: 1, subtracao: 3, medidas: 3, media: 0, divisao: 2, comparar: 1, equivalentes: 1, somar: 1, fracoes: 1, proporcao: 0, porcentagem: 1, graficos: 2, perimetro: 3, area: 2, multiplos: 2, divisores: 2, razao: 0 };
const depois = { ...antes, multiplicacao: 3, divisao: 3, comparar: 2, equivalentes: 3, somar: 2, fracoes: 3, proporcao: 2, porcentagem: 2, razao: 3, decimais: 3, operar: 2, multiplos: 3 };
export const NIVEL_ANTES = PONTOS.map((p) => antes[p.id]);
export const NIVEL_DEPOIS = PONTOS.map((p) => depois[p.id]);

// posições da palavra dentro de uma caixa (px). Em tela estreita vira duas linhas: NE / XO
export const TRACO = 2.05;
export function palavra(x, y, w, h, empilhada) {
  const larg = { N: 7, E: 5.8, X: 7.4, O: 10 };
  const vao = 2.9;
  const linhas = empilhada ? ["NE", "XO"] : ["NEXO"];
  const largLinha = (l) => [...l].reduce((s, c) => s + larg[c], 0) + vao * (l.length - 1);
  const lw = Math.max(...linhas.map(largLinha)) + TRACO;
  const alt = 10 * linhas.length + (linhas.length - 1) * 3.4 + TRACO + .8;
  const u = Math.min(w / lw, h / alt);
  const orig = {};
  linhas.forEach((l, k) => {
    // em duas linhas, a segunda letra encosta na direita para as linhas fecharem um bloco
    let cx = x + (w - lw * u) / 2 + (TRACO / 2) * u;
    const sobra = (lw - TRACO - largLinha(l)) * u;
    [...l].forEach((c, j) => {
      if (j) cx += vao * u + sobra;
      orig[c] = [cx, y + (h - alt * u) / 2 + (TRACO / 2 + .4 + k * 13.4) * u];
      cx += larg[c] * u;
    });
  });
  return { u, orig, pos: PONTOS.map((p) => [orig[p.letra][0] + p.lx * u, orig[p.letra][1] + p.ly * u]) };
}

// figura parada (sem JavaScript ou com "reduzir movimento")
export function figura(etapa) {
  const W = 760, H = 560, M = 60;
  const r = (n) => +n.toFixed(1);
  const niveis = etapa >= 4 ? NIVEL_DEPOIS : NIVEL_ANTES;
  const naTrilha = new Set(TRILHA.map((id) => INDICE[id]));
  const pos = PONTOS.map((p) => {
    const [x, y] = etapa === 3 && POS_TRILHA[p.id] ? POS_TRILHA[p.id] : [p.mx, p.my];
    return [M + x * (W - 2 * M), 34 + y * (H - 90)];
  });
  const foco = etapa === 2 || etapa === 3;
  const linhas = LIGACOES.filter((l) => l.tipo !== "s").map((l) => {
    const t = naTrilha.has(l.a) && naTrilha.has(l.b);
    if (etapa === 3 && !t) return "";
    return `<line x1="${r(pos[l.a][0])}" y1="${r(pos[l.a][1])}" x2="${r(pos[l.b][0])}" y2="${r(pos[l.b][1])}" class="lig${foco && t ? " forte" : ""}"${etapa === 2 && t ? ' stroke-dasharray="3 9"' : ""}/>`;
  }).join("");
  const pontos = PONTOS.map((p, i) => {
    if (etapa === 3 && !naTrilha.has(i)) return "";
    const n = niveis[i], R = foco && naTrilha.has(i) ? 17 : 12;
    const [x, y] = pos[i].map(r);
    const apaga = foco && !naTrilha.has(i) ? ' opacity=".35"' : "";
    return `<g${apaga}><circle cx="${x}" cy="${y}" r="${R}" class="face"${n === 0 ? ' stroke-dasharray="4 4"' : ""}/>${n ? `<circle cx="${x}" cy="${y}" r="${R / 2}" class="fatia" stroke-width="${R}" stroke-dasharray="${r(FATIA[n] * Math.PI * R)} 999" transform="rotate(-90 ${x} ${y})"/>` : ""}<text x="${x}" y="${(etapa === 3 ? p.id === "equivalentes" || p.id === "proporcao" : p.lado === "c") ? y - R - 9 : y + R + 19}" text-anchor="${etapa === 3 && (p.id === "equivalentes" || p.id === "proporcao") ? "end" : "middle"}">${p.nome}</text></g>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa de habilidades na etapa ${["", "diagnóstico", "lacunas", "trilha", "evolução"][etapa]}">${linhas}${pontos}</svg>`;
}
export function palavraParada() {
  const { u, pos } = palavra(0, 0, 1400, 470, false);
  const r = (n) => +n.toFixed(1);
  return `<svg viewBox="0 0 1400 470" aria-hidden="true">${LIGACOES.filter((l) => l.tipo !== "m").map((l) => `<line x1="${r(pos[l.a][0])}" y1="${r(pos[l.a][1])}" x2="${r(pos[l.b][0])}" y2="${r(pos[l.b][1])}" stroke-width="${r(TRACO * u)}"/>`).join("")}${pos.map(([x, y]) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(u * .42)}"/>`).join("")}</svg>`;
}
