// Dados FICTÍCIOS da demonstração e as peças de tela que a página e o montar.mjs compartilham.
import { ESTADOS, PONTOS, INDICE, NIVEL_ANTES, NIVEL_DEPOIS } from "./mapa.js";

export const HABILIDADES = [
  { id: "divisao", nome: "Divisão", verificar: ["Multiplicação", "Subtração"], pesos: [2, 5, 8, 13],
    questoes: [["84 ÷ 4", "21", "20"], ["96 figurinhas para 8 amigos. Quantas para cada um?", "12", "88"], ["150 ÷ 6", "25", "24"], ["75 ovos em caixas de 12. Quantas caixas cheias?", "6", "7"]],
    atividades: [["Repartir em partes iguais", 15], ["Dividir a conta da cantina", 20], ["Quantas caixas cabem?", 15]] },
  { id: "fracoes", nome: "Frações", verificar: ["Divisão"], pesos: [3, 10, 8, 7],
    questoes: [["Comeram 1/4 do bolo. Que parte sobrou?", "3/4", "1/4"], ["Quanto é 2/3 de 18?", "12", "9"], ["Qual é maior: 3/5 ou 3/8?", "3/5", "3/8"], ["Metade de 3/4 de xícara", "3/8", "3/2"]],
    atividades: [["Partes de um bolo", 20], ["Dobrar papel, achar a fração", 15], ["Frações na receita", 25]] },
  { id: "equivalentes", nome: "Frações equivalentes", verificar: ["Frações", "Múltiplos"], pesos: [5, 10, 8, 5],
    questoes: [["1/2 é igual a quantos décimos?", "5", "2"], ["3/4 = 6/?", "8", "7"], ["Simplifique 12/18", "2/3", "2/8"], ["Qual não é igual a 2/5: 4/10, 6/15 ou 8/25?", "8/25", "6/15"]],
    atividades: [["Barras do mesmo tamanho", 15], ["Dominó de frações", 20], ["Dobrar papel, achar a fração", 15]] },
  { id: "razao", nome: "Razão", verificar: ["Frações equivalentes", "Multiplicação"], pesos: [9, 9, 6, 4],
    questoes: [["1 copo de suco para 3 de água. E para 4 de suco?", "12", "6"], ["12 meninas e 16 meninos. Qual é a razão?", "3 para 4", "4 para 3"], ["6 pães custam R$ 9. E 10 pães?", "R$ 15", "R$ 13"], ["No mapa, 1 cm vale 5 km. E 7 cm?", "35 km", "12 km"]],
    atividades: [["Suco na medida", 20], ["Escala do bairro", 25], ["Receita para a turma toda", 20]] },
  { id: "decimais", nome: "Decimais", verificar: ["Sistema decimal", "Frações"], pesos: [4, 6, 9, 9],
    questoes: [["0,5 + 0,25", "0,75", "0,30"], ["Qual é maior: 0,7 ou 0,65?", "0,7", "0,65"], ["3 × 1,5", "4,5", "3,5"], ["Escreva 7/10 com vírgula", "0,7", "7,10"]],
    atividades: [["Medir com a régua", 15], ["Troco na feira", 20], ["Reta dos decimais", 15]] },
  { id: "porcentagem", nome: "Porcentagem", verificar: ["Frações", "Divisão"], pesos: [6, 12, 6, 4],
    questoes: [["25% de 80", "20", "25"], ["Camiseta de R$ 60 com 10% de desconto", "R$ 54", "R$ 50"], ["Escreva 3/4 em porcentagem", "75%", "34%"], ["15 de 60 estudantes. Quantos por cento?", "25%", "15%"]],
    atividades: [["Desconto na feira", 25], ["Encher a jarra: 25, 50, 75", 15], ["Ler um gráfico de jornal", 20]] },
];

export const ESTUDANTES = ["Alice M.", "Antônio R.", "Beatriz S.", "Bruno C.", "Caio F.", "Cecília N.", "Davi L.", "Eduarda P.", "Enzo T.", "Fernanda G.", "Gabriel O.", "Heloísa D.", "Igor V.", "Isadora B.", "João H.", "Júlia A.", "Kauã S.", "Laura E.", "Lia N.", "Luan M.", "Manuela R.", "Mateus J.", "Nicole F.", "Otávio C.", "Rafaela L.", "Samuel P.", "Tainá O.", "Yasmin K."];

// sorteio com semente fixa: a mesma turma fictícia em toda visita
let semente = 20;
const sorte = () => ((semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648);
const embaralha = (v) => { for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };

// estado[momento][habilidade][estudante]. Nem todo mundo avança, e alguns recuam.
const diag = HABILIDADES.map((h) => embaralha(h.pesos.flatMap((n, e) => Array(n).fill(e))));
const LIA = ESTUDANTES.indexOf("Lia N.");
[2, 1, 1, 0, 2, 1].forEach((alvo, h) => { // a jornada contada acima é a da Lia
  const troca = diag[h].findIndex((e, i) => e === alvo && i !== LIA);
  [diag[h][LIA], diag[h][troca]] = [diag[h][troca], diag[h][LIA]];
});
const reav = diag.map((linha) => linha.map((e) => { const r = sorte(); return e === 3 ? (r < .9 ? 3 : 2) : r < .34 ? e : r < .84 ? e + 1 : r < .96 ? Math.min(3, e + 2) : Math.max(0, e - 1); }));
[3, 3, 3, 3, 3, 2].forEach((e, h) => { reav[h][LIA] = e; });
export const ESTADO = [diag, reav];
export const SELECAO_INICIAL = { h: 5, a: LIA };
export const contar = (m, h) => [0, 1, 2, 3].map((e) => ESTADO[m][h].filter((x) => x === e).length);

// o ponto que enche: forma + cor, nunca só cor
export function glifo(e, t = 18) {
  const giz = 'stroke="#0A3533" stroke-width="2"';
  const dentro = ["", '<path d="M10 10V2a8 8 0 0 1 8 8Z" fill="#E8590C"/>', '<path d="M10 2a8 8 0 0 1 0 16Z" fill="#F0A500"/>', '<circle cx="10" cy="10" r="8" fill="#0F766E"/>'][e];
  return `<svg class="glifo" width="${t}" height="${t}" viewBox="0 0 20 20" aria-hidden="true">${dentro}<circle cx="10" cy="10" r="8" fill="none" ${giz}${e === 0 ? ' stroke-dasharray="3.2 3"' : ""}/></svg>`;
}
// ficha da etapa Evolução: os mesmos estados que a Lia tem no mapa
export const comparar = () => `<ul>${["divisao", "fracoes", "razao", "porcentagem", "potencias"].map((id) => {
  const i = INDICE[id], de = NIVEL_ANTES[i], para = NIVEL_DEPOIS[i];
  return `<li><b>${PONTOS[i].nome}</b>${glifo(de, 24)}<i></i>${glifo(para, 24)}<span class="so-leitor">De ${ESTADOS[de].toLowerCase()} para ${ESTADOS[para].toLowerCase()}</span></li>`;
}).join("")}</ul>`;
// ficha da etapa Lacunas: as quatro respostas da Lia, as mesmas do painel
export const lacuna = () => respostas(5, LIA).map(([q, s]) => `<li><span>${q[0]}</span><b>${s === "certa" ? q[1] : q[2]}</b><em${s === "certa" ? ' class="ok">certa' : ">rever"}</em></li>`).join("");
export const legenda = () => ESTADOS.map((n, e) => `<li>${glifo(e, 18)}${n}</li>`).join("");

export function listaHabilidades(sel) {
  return HABILIDADES.map((h, i) => {
    const c = contar(0, i);
    return `<button type="button" class="hab" data-h="${i}" aria-pressed="${i === sel}"><span class="hab-nome">${h.nome}</span><span class="hab-barra" aria-hidden="true">${c.map((n, e) => `<i class="e${e}" style="flex:${n}"></i>`).join("")}</span><span class="hab-nota">${c[1]} com dificuldade inicial</span></button>`;
  }).join("");
}
export function turma(h, a) {
  const c = contar(0, h);
  return [1, 2, 3, 0].map((e) => `<div class="grupo"><h4>${glifo(e, 18)}${ESTADOS[e]} <b>${c[e]}</b></h4><div class="grupo-pontos">${ESTUDANTES.map((n, i) => ESTADO[0][h][i] !== e ? "" : `<button type="button" class="aluno" data-a="${i}" aria-pressed="${i === a}" aria-label="${n}, ${ESTADOS[e].toLowerCase()}">${glifo(e, 22)}<span>${n}</span></button>`).join("")}</div></div>`).join("");
}
export function respostas(h, a) { // quais questões acertou, coerente com o estado
  const e = ESTADO[0][h][a], gira = (a * 3 + h) % 4;
  return HABILIDADES[h].questoes.map((q, i) => {
    const k = (i + gira) % 4;
    if (e === 0) return [q, k === 0 ? "certa" : "branco"];
    return [q, k < [0, 1, 2, 3 + (a % 2)][e] ? "certa" : "rever"];
  });
}
export function detalhe(h, a, decisao = null, indice = 0, contestada = false) {
  const hab = HABILIDADES[h], e = ESTADO[0][h][a], r = respostas(h, a);
  const rever = r.filter((x) => x[1] === "rever").length;
  const leitura = [
    "Só uma resposta até aqui. É pouco para concluir qualquer coisa.",
    `${rever} das 4 respostas pedem revisão. É uma primeira leitura, ainda não uma conclusão.`,
    "As respostas apontam para lados diferentes. Uma conversa ou mais questões ajudam.",
    "As respostas são consistentes. Dá para seguir adiante.",
  ][e];
  const [atv, min] = hab.atividades[indice];
  const sugestao = e === 3 ? "" : e === 0
    ? `<div class="sugestao"><p class="rotulo">Próximo passo sugerido</p><p class="atv">Mais 3 questões curtas de ${hab.nome.toLowerCase()}</p><p class="porque">Porque uma resposta só não sustenta uma leitura.</p>${botoes(decisao, false)}</div>`
    : `<div class="sugestao"><p class="rotulo">Atividade sugerida</p><p class="atv">${atv} <small>${min} min</small></p><p class="porque">Porque ${rever} ${rever === 1 ? "resposta" : "respostas"} de ${hab.nome.toLowerCase()} ${rever === 1 ? "pede" : "pedem"} revisão. Vale verificar antes: ${hab.verificar.join(" e ").toLowerCase()}.</p>${botoes(decisao, true)}</div>`;
  return `<div class="det-topo"><h4>${ESTUDANTES[a]}</h4><p>${glifo(e, 20)}${hab.nome}: ${ESTADOS[e].toLowerCase()}</p></div>
<ul class="resp">${r.map(([q, s]) => `<li class="${s}"><span>${q[0]}</span><b>${s === "branco" ? "sem resposta" : s === "certa" ? q[1] : q[2]}</b><em>${s === "certa" ? "certa" : s === "rever" ? "rever" : "em branco"}</em></li>`).join("")}</ul>
${contestada
    ? `<p class="leitura contestada"><b>Leitura contestada.</b> Ela deixa de orientar sugestões até você rever as respostas. <button type="button" data-d="manter">Voltar atrás</button></p>`
    : `<p class="leitura">${leitura} <button type="button" data-d="contestar">Contestar leitura</button></p>${sugestao}`}`;
}
function botoes(decisao, troca) {
  if (decisao === "aceita") return `<p class="feito" tabindex="-1">Aceita. A atividade entra no plano da semana. <button type="button" data-d="desfazer">Desfazer</button></p>`;
  if (decisao === "rejeitada") return `<p class="feito" tabindex="-1">Rejeitada. Nada foi enviado, e a escolha fica registrada para revisar a sugestão. <button type="button" data-d="desfazer">Desfazer</button></p>`;
  return `<div class="botoes"><button type="button" class="b-sim" data-d="aceita">Aceitar</button>${troca ? '<button type="button" data-d="trocar">Trocar atividade</button>' : ""}<button type="button" data-d="rejeitada">Rejeitar</button></div>`;
}

export function tabelaIndicadores(m) {
  return HABILIDADES.map((h, i) => { const c = contar(m, i); return `<tr data-h="${i}"><th scope="row"><button type="button" aria-pressed="false">${h.nome}</button></th>${[0, 1, 2, 3].map((e) => `<td data-e="${e}"><b>${c[e]}</b><span class="nuvem">${ESTUDANTES.map((_, a) => ESTADO[m][i][a] === e ? `<i data-a="${a}">${glifo(e, 15)}</i>` : "").join("")}</span></td>`).join("")}</tr>`; }).join("");
}
export function leituraIndicadores(h) {
  const a = contar(0, h), d = contar(1, h);
  return `<strong>${HABILIDADES[h].nome}:</strong> ${a[3]} estudantes com evidência consistente no diagnóstico e ${d[3]} na reavaliação. Com dificuldade inicial, eram ${a[1]} e ficaram ${d[1]}.`;
}
