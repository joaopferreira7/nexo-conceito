import { PONTOS, LIGACOES, TRILHA, POS_TRILHA, INDICE, NIVEL_ANTES, NIVEL_DEPOIS, FATIA, TRACO, palavra } from "./mapa.js";
import * as D from "./dados.js";

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const faixa = (v, a, b) => lim((v - a) / (b - a)), suave = (t) => t * t * (3 - 2 * t);
const mola = (t) => { const x = t - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const parado = document.documentElement.classList.contains("parado");
const NS = "http://www.w3.org/2000/svg";
// só escreve no SVG o que mudou: parado, o mapa quase não custa nada
const novo = (tag, pai, attrs = {}) => { const e = document.createElementNS(NS, tag), cru = e.setAttribute.bind(e), tem = {}; e.setAttribute = (k, v) => { v = String(v); if (tem[k] !== v) { tem[k] = v; cru(k, v); } }; for (const k in attrs) e.setAttribute(k, attrs[k]); pai.append(e); return e; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// no meio do caminho entre duas cores distantes, passa por tons de fim de tarde em vez de marrom
const MEIO = { "#FF8243#0A3533": ["#D2503A", "#5A2638"], "#062624#FFD0D3": ["#7A3A4C", "#D98C97"] };
const corFundo = (a, b, t) => { const m = MEIO[a + b]; if (!m) return cor(a, b, t); const v = [a, ...m, b], k = Math.min(2, Math.floor(t * 3)); return cor(v[k], v[k + 1], t * 3 - k); };
const cor = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(",")})`; };

/* ---------- a palavra que vira mapa ---------- */
const naTrilha = new Set(TRILHA.map((id) => INDICE[id]));
const ordemTrilha = TRILHA.map((id) => INDICE[id]);
const trecho = (l) => { for (let k = 0; k < ordemTrilha.length - 1; k++) if ((l.a === ordemTrilha[k] && l.b === ordemTrilha[k + 1]) || (l.b === ordemTrilha[k] && l.a === ordemTrilha[k + 1])) return k; return -1; };
//             topo       diagnóstico lacunas    trilha     evolução
const FUNDO = ["#FF8243", "#0A3533", "#062624", "#FFD0D3", "#FFC62E"];
const LINHA = ["#0A3533", "#5E9C94", "#3B6F69", "#0A3533", "#0A3533"];
const TINTA = ["#0A3533", "#F1F8F5", "#F1F8F5", "#0A3533", "#0A3533"];
const FACE = ["#FF8243", "#0A3533", "#062624", "#FFFDFA", "#FFFDFA"];
const CHEIO = ["#FF8243", "#FFC62E", "#FFC62E", "#FF8243", "#0A3533"];

function criarRede(svg) {
  const gl = novo("g", svg), gr = novo("g", svg), gp = novo("g", svg);
  const linhas = LIGACOES.map((l) => ({ ...l, k: trecho(l), el: novo("line", gl) }));
  const respostas = PONTOS.flatMap((p, i) => NIVEL_ANTES[i] ? [0, 1].map((j) => ({ i, j, el: novo("circle", gr, { r: 5, fill: "#FF8243" }) })) : []);
  const pontos = PONTOS.map((p) => {
    const g = novo("g", gp);
    return { ...p, g, anel: novo("circle", g, { fill: "none", stroke: "#FF8243", "stroke-width": 3 }), face: novo("circle", g), fatia: novo("circle", g, { fill: "none", transform: "rotate(-90)" }), txt: Object.assign(novo("text", g), { textContent: p.nome }), ex: 0, ey: 0, vx: 0, vy: 0 };
  });
  return { linhas, pontos, respostas };
}

if (!parado) {
  const historia = $(".historia"), palco = $("#palco"), passos = $$("[data-passo]"), legenda = $(".palco-legenda"), abertura = $(".abertura");
  const rede = criarRede($("#rede")), objs = $$(".obj").map((el) => ({ el, id: el.dataset.obj }));
  let W, H, baixo, estreito, empilha, mundo, topo, mapa, trilha, janelas, vao, s = 0, alvo = 0;
  const mouse = { x: -999, y: -999 };

  const docY = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  function medir() {
    W = palco.clientWidth; H = palco.clientHeight; estreito = W < 1081; empilha = W < 1081 && H > W * 1.15;
    const texto = abertura.querySelector(".abertura-texto").offsetHeight, livre = H - 86 - texto;
    topo = empilha ? palavra(18, 84, W - 36, livre - 84, true) : palavra(W * .05, 86, W * .9, Math.min(H * .53, livre - Math.max(28, H * .05) - 20), false);
    baixo = 86 + (topo.orig.N[1] - 86) + 11.2 * topo.u;
    vao = [topo.orig.X[1] + 11.2 * topo.u, $(".abertura-texto").offsetTop]; // no celular, a faixa livre entre as letras e o texto
    // onde o mapa mora: à direita do texto, ou no alto da tela no celular
    const cx = estreito ? (() => { const w = Math.min(W - 84, H * .8); return { x: (W - w) / 2 - 6, y: 104, w, h: H * .55 }; })() : { x: Math.max(W * .44, 620), y: 118, w: W - Math.max(W * .44, 620) - 80, h: H - 118 - 120 };
    mapa = PONTOS.map((p) => [cx.x + p.mx * cx.w, cx.y + p.my * cx.h]);
    trilha = PONTOS.map((p, i) => { const q = POS_TRILHA[p.id]; return q ? [cx.x + q[0] * cx.w, cx.y + 40 + q[1] * (cx.h - 40)] : mapa[i]; });
    // em que trecho da rolagem cada etapa vira a seguinte: [começo, fim]
    const base = docY(historia), cartao = passos.map((p) => p.querySelector(".passo-texto")), centro = passos.map((p, k) => (k ? docY(p) + p.offsetHeight / 2 - innerHeight / 2 : base));
    janelas = [0, 1, 2, 3].map((k) => {
      if (!estreito) { const d = centro[k + 1] - centro[k]; return k ? [centro[k] + d * .3, centro[k] + d * .72] : [base + d * .04, base + d * .82]; }
      // com o cartão por cima do mapa, a virada acontece entre um cartão e outro, com o mapa à vista
      const fim = docY(cartao[k + 1]) - innerHeight * .82;
      return [k ? docY(cartao[k]) + cartao[k].offsetHeight - innerHeight * .42 : base + 20, fim];
    });
    ler();
  }
  function ler() { alvo = janelas.reduce((soma, [a, b]) => soma + faixa(scrollY, a, b), 0); }
  // onde cada objeto fica no topo, em unidades da letra: [letra, dx, dy, tamanho]
  // os três de baixo pousam na mesma linha: { posição na largura, escala, altura/largura da foto }
  const FILA = { divisao: { em: .54, k: 1.15, h: .6 }, razao: { em: .712, k: 1.15, h: .34 }, porcentagem: { em: .875, k: .95, h: 1 } };
  const LUGAR = { fracoes: ["O", 5, 5, 6.9], divisao: FILA.divisao, razao: FILA.razao, porcentagem: FILA.porcentagem, lapis: ["X", 3.7, -.1, 5.4] };
  const LUGAR_CEL = { fracoes: ["O", 5, 5, 6.6], razao: "vao", lapis: ["X", 3.7, -.6, 5], divisao: ["N", 10.6, 10.4, 4.9] };

  function desenhar(tempo) {
    const sm = suave(faixa(s, 0, 1)), e = Math.min(3, Math.floor(s)), et = s - e;
    const c = (v) => cor(v[e], v[e + 1], suave(et));
    const ft = e === 0 ? faixa(et, .42, .8) : e === 2 ? faixa(et, .3, .7) : et, fundo = corFundo(FUNDO[e], FUNDO[e + 1], suave(ft));
    if (fundo !== mundo) historia.style.setProperty("--mundo", (mundo = fundo)); abertura.style.opacity = 1 - faixa(s, .04, .2); abertura.style.visibility = s > .2 ? "hidden" : "visible";
    const linha = c(LINHA), tinta = c(TINTA), face = c(FACE), cheio = c(CHEIO);
    const gap = faixa(s, 1.35, 1.95) * (1 - faixa(s, 2.1, 2.5)), tr = suave(faixa(s, 2.15, 2.9)) * (1 - suave(faixa(s, 3.1, 3.8)));
    const foco = Math.max(faixa(s, 1.3, 1.8), 0) * (1 - faixa(s, 3.15, 3.7));
    const u = topo.u, pos = rede.pontos.map((p, i) => {
      const at = suave(lim(faixa(s, 0, 1) * 1.5 - (i % 7) * .07)); // cada ponto sai num tempo
      let x = mix(topo.pos[i][0], mapa[i][0], at), y = mix(topo.pos[i][1], mapa[i][1], at);
      const arco = Math.sin(at * Math.PI) * 60 * (i % 2 ? 1 : -1); x += arco * .5; y += arco;
      x = mix(x, trilha[i][0], tr); y = mix(y, trilha[i][1], tr);
      return [x + p.ex, y + p.ey];
    });
    rede.linhas.forEach((l) => {
      const [a, b] = [pos[l.a], pos[l.b]], t = l.k >= 0;
      let op = l.tipo === "s" ? 1 - faixa(s, .12, .5) : l.tipo === "m" ? faixa(s, .65, 1) : 1, larg = mix(TRACO * u, 2.5, suave(faixa(s, .02, .8))), tom = linha, traco = "";
      if (l.tipo !== "s" && !t) op *= 1 - foco * .72;
      if (!t && tr) op *= 1 - tr * .9;
      if (t && gap > 0) { const v = faixa(gap, (4 - l.k) / 6, (4 - l.k) / 6 + .3); if (v > 0) { tom = "#FF8243"; larg = mix(larg, 5, v); traco = "2 12"; } }
      if (t && tr > .02 && s < 3.6) { const v = faixa(s, 2.35 + l.k * .09, 2.5 + l.k * .09); larg = mix(3, 9, v * tr); }
      l.el.setAttribute("x1", a[0].toFixed(1)); l.el.setAttribute("y1", a[1].toFixed(1)); l.el.setAttribute("x2", b[0].toFixed(1)); l.el.setAttribute("y2", b[1].toFixed(1));
      l.el.setAttribute("stroke", tom); l.el.setAttribute("stroke-width", larg.toFixed(2)); l.el.setAttribute("opacity", op.toFixed(3)); l.el.setAttribute("stroke-dasharray", traco);
    });
    const origem = estreito ? [W / 2, H + 20] : [Math.min(W * .36, 560), H * .72];
    rede.respostas.forEach(({ i, j, el }) => {
      const t = faixa(s, .56 + (i % 12) * .014 + j * .04, .76 + (i % 12) * .014 + j * .04), q = suave(t);
      el.setAttribute("opacity", t > 0 && t < 1 ? 1 : 0);
      el.setAttribute("cx", mix(origem[0], pos[i][0], q)); el.setAttribute("cy", mix(origem[1], pos[i][1], q) - Math.sin(t * Math.PI) * 70);
    });
    const Rm = W < 761 ? 9 : 13;
    rede.pontos.forEach((p, i) => {
      const t = naTrilha.has(i), destaque = t ? Math.max(gap, tr) : 0;
      const R = mix(u * .42, Rm, sm) + destaque * (W < 761 ? 4 : 7);
      const sobe = faixa(s, .75 + (i % 12) * .014, .84 + (i % 12) * .014), evo = faixa(s, 3.35 + (i % 9) * .05, 3.55 + (i % 9) * .05);
      const f = mix(FATIA[NIVEL_ANTES[i]] * sobe, FATIA[NIVEL_DEPOIS[i]], evo), vazio = f < .01 && s > .8;
      p.g.setAttribute("transform", `translate(${pos[i][0].toFixed(1)} ${pos[i][1].toFixed(1)})`);
      p.g.setAttribute("opacity", t ? 1 : (1 - foco * .66) * (1 - tr * .8));
      p.face.setAttribute("r", R.toFixed(1)); p.face.setAttribute("fill", face); p.face.setAttribute("stroke", tinta); p.face.setAttribute("stroke-width", (2.5 * sm).toFixed(2)); p.face.setAttribute("stroke-dasharray", vazio ? "4 4" : "");
      p.fatia.setAttribute("r", (R / 2).toFixed(2)); p.fatia.setAttribute("stroke", cheio); p.fatia.setAttribute("stroke-width", R.toFixed(2)); p.fatia.setAttribute("stroke-dasharray", `${(f * Math.PI * R).toFixed(2)} 999`); p.fatia.setAttribute("opacity", f > .01 ? 1 : 0);
      const verif = gap * (p.id === "porcentagem" || p.id === "fracoes" || p.id === "divisao" ? 1 : 0);
      p.anel.setAttribute("opacity", verif); p.anel.setAttribute("r", (R + 9 + Math.sin(tempo / 420) * 2.5).toFixed(1));
      p.txt.setAttribute("y", p.lado === "c" && tr < .5 ? -R - 11 - verif * 9 : R + 20 + verif * 9);
      p.txt.setAttribute("fill", tinta); p.txt.setAttribute("stroke", fundo);
      const vis = W < 761 ? (t && p.id !== "equivalentes" && p.id !== "proporcao" ? (p.id === "razao" ? tr : 1) : 0) : 1;
      p.txt.setAttribute("opacity", vis * faixa(s, .85, 1) * (t ? 1 : 1 - foco * .3));
    });
    const lugar = empilha ? LUGAR_CEL : LUGAR;
    objs.forEach(({ el, id }, k) => {
      const i = INDICE[id], l = lugar[id], dentro = id in POS_TRILHA;
      let x, y, tam, op = 1, giro = 0;
      const fila = l && l.em, noVao = l === "vao", justo = W < 1340, lado = Math.min(W * (justo ? .135 : .145), (H - baixo) * .62), livre = vao[1] - vao[0];
      const bt = fila ? lado * (justo ? Math.min(1, l.k) : l.k) : noVao ? Math.min(W * .4, livre * 1.7) : l ? l[3] * u : 60;
      const bx = fila ? (l.em + (justo && id === "divisao" ? .035 : 0)) * W : noVao ? 20 + bt / 2 : l ? topo.orig[l[0]][0] + l[1] * u : W / 2, by = fila ? baixo + (H - baixo) * .4 + lado * .475 - (bt * l.h) / 2 : noVao ? vao[0] + livre * .5 : l ? topo.orig[l[0]][1] + l[2] * u : H * .4;
      const boia = Math.sin(tempo / 1500 + k * 1.7) * 5 * (1 - faixa(s, 0, .3)), px = (mouse.x > 0 ? mouse.x / W - .5 : 0) * 14 * (1 - faixa(s, 0, .2)) * (k % 2 ? 1 : -1);
      if (dentro && s >= 2) { // na trilha, cada objeto salta do seu ponto
        const n = ordemTrilha.indexOf(i), v = mola(faixa(s, 2.45 + n * .07, 2.75 + n * .07)) * (1 - suave(faixa(s, 3.05, 3.4)));
        tam = (estreito ? Math.min(W * .22, H * .15) : Math.min(W * .125, H * .23)) * (id === "porcentagem" ? .86 : 1) * Math.max(0, v); if (!estreito) tam = Math.min(tam, pos[i][1] - 116); x = pos[i][0]; y = pos[i][1] - tam * .62 - 14; if (!estreito) y = Math.max(y, 88 + tam / 2); op = v > .02 ? 1 : 0;
      } else {
        const t = suave(faixa(s, .02 + k * .03, .8));
        x = mix(bx + px, dentro ? pos[i][0] : bx + (id === "lapis" ? .3 : -.2) * W, t); y = mix(by + boia, dentro ? pos[i][1] : by - 30, t); tam = mix(bt, dentro ? 22 : bt, t); giro = Math.sin(t * Math.PI) * -22; op = (l && !(noVao && livre < 40) ? 1 : 0) * (1 - faixa(s, dentro ? .7 : .08, dentro ? .84 : .26));
      }
      el.style.opacity = op.toFixed(2); el.style.visibility = op < .02 ? "hidden" : "visible";
      el.style.transform = `translate(${(x - 100).toFixed(1)}px,${(y - 100).toFixed(1)}px) rotate(${giro.toFixed(1)}deg) scale(${(tam / 200).toFixed(4)})`;
    });
    legenda.style.opacity = faixa(s, .85, 1);
  }

  // a palavra é elástica: os pontos fogem do ponteiro e voltam
  function elastico() {
    const forca = 1 - faixa(s, 0, .5);
    rede.pontos.forEach((p, i) => {
      const dx = topo.pos[i][0] + p.ex - mouse.x, dy = topo.pos[i][1] + p.ey - mouse.y, d = Math.hypot(dx, dy) || 1, alc = topo.u * 5.5;
      const f = d < alc ? (1 - d / alc) * 3.4 * forca : 0;
      p.vx = (p.vx + (dx / d) * f - p.ex * .07) * .84; p.vy = (p.vy + (dy / d) * f - p.ey * .07) * .84; p.ex += p.vx; p.ey += p.vy;
    });
  }
  let rodando = false, visivel = true;
  function quadro(t) {
    if (!visivel) { rodando = false; return; }
    s += (alvo - s) * .13; if (Math.abs(alvo - s) < .0004) s = alvo;
    elastico(); desenhar(t); requestAnimationFrame(quadro);
  }
  const ligar = () => { if (!rodando && visivel) { rodando = true; requestAnimationFrame(quadro); } };
  new IntersectionObserver(([x]) => { visivel = x.isIntersecting; ligar(); }).observe(historia);
  addEventListener("pointermove", (ev) => { if (ev.pointerType === "mouse") { mouse.x = ev.clientX; mouse.y = ev.clientY + (s < .5 ? 0 : 0); } }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  addEventListener("scroll", ler, { passive: true }); addEventListener("resize", medir); addEventListener("load", medir); document.fonts?.ready.then(medir);
  medir(); s = alvo; ligar();

  /* fecho: os pontos chegam cheios e voltam a escrever NEXO */
  const fecho = $("#fecho"), fim = criarRede($("#rede-fim")); fim.respostas.forEach((r) => r.el.remove());
  const espalha = PONTOS.map((_, i) => [((i * 137) % 100) / 100, ((i * 61) % 100) / 100]);
  function fechar() {
    const w = fecho.clientWidth, h = fecho.clientHeight, est = h > w * 1.15 && w < 1081, q = est ? palavra(18, 90, w - 36, h * .56, true) : palavra(w * .05, 104, w * .9, h * .6, false);
    const r = fecho.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
    const v = faixa(innerHeight - r.top, innerHeight * .15, innerHeight * .92);
    const pos = q.pos.map(([x, y], i) => { const t = suave(lim(v * 1.35 - (i % 8) * .045)); return [mix(espalha[i][0] * w, x, t), mix(espalha[i][1] * h * .9, y, t), t]; });
    fim.linhas.forEach((l) => { if (l.tipo === "m") { l.el.style.display = "none"; return; } const [a, b] = [pos[l.a], pos[l.b]], t = Math.min(a[2], b[2]); for (const [k, val] of [["x1", a[0]], ["y1", a[1]], ["x2", b[0]], ["y2", b[1]], ["stroke-width", mix(2, TRACO * q.u, t * t)]]) l.el.setAttribute(k, val.toFixed(1)); l.el.setAttribute("stroke", "#0A3533"); });
    fim.pontos.forEach((p, i) => { p.g.setAttribute("transform", `translate(${pos[i][0].toFixed(1)} ${pos[i][1].toFixed(1)})`); p.face.setAttribute("r", (q.u * .5).toFixed(1)); p.face.setAttribute("fill", "#FFC62E"); p.anel.setAttribute("opacity", 0); p.txt.style.display = "none"; });
  }
  /* janela do professor deita ao chegar; objetos soltos andam com a rolagem */
  const janela = $("#janela"), soltos = $$("[data-flutua]"), foto = () => $(".sala-foto");
  function rolar() {
    const vh = innerHeight, r = janela.parentElement.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) { const t = suave(faixa(janela.offsetTop + r.top, vh * .95, vh * .3)); janela.style.transform = t < 1 ? `perspective(1600px) rotateX(${(1 - t) * 24}deg) scale(${mix(.9, 1, t)})` : ""; }
    soltos.forEach((el) => { const c = el.parentElement.getBoundingClientRect(); if (c.top < vh && c.bottom > 0) el.style.transform = `translateY(${((c.top + c.height / 2 - vh / 2) * +el.dataset.flutua).toFixed(1)}px) rotate(${(c.top * +el.dataset.flutua * .06).toFixed(1)}deg)`; });
    const f = foto(); if (f) { const c = f.parentElement.getBoundingClientRect(); if (c.top < vh && c.bottom > 0) f.style.transform = `translateY(${(faixa(vh - c.top, 0, vh + c.height) - .5) * 7}%)`; }
    fechar();
  }
  addEventListener("scroll", rolar, { passive: true }); addEventListener("resize", rolar); addEventListener("load", rolar); rolar();

  const obs = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("chegou"); obs.unobserve(x.target); } }), { threshold: .2 });
  $$(".cartao").forEach((c, i) => { c.style.setProperty("--i", i % 3); obs.observe(c); });
}

/* ---------- painel do professor ---------- */
{
  let { h, a } = D.SELECAO_INICIAL; const decisoes = {}, indices = {}, contestadas = {};
  const chave = () => `${h}-${a}`;
  const elH = $("#habilidades"), elT = $("#turma"), elD = $("#detalhe");
  const det = () => { elD.innerHTML = D.detalhe(h, a, decisoes[chave()], indices[chave()] || 0, contestadas[chave()]); };
  elH.addEventListener("click", (ev) => { const b = ev.target.closest("[data-h]"); if (!b) return; h = +b.dataset.h; $$(".hab", elH).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#turma-titulo").textContent = `${D.HABILIDADES[h].nome} na turma`; elT.innerHTML = D.turma(h, a); det(); });
  { const b = $("[aria-pressed=true]", elH); elH.scrollLeft = b.offsetLeft - elH.offsetLeft - 20; }
  elT.addEventListener("click", (ev) => { const b = ev.target.closest("[data-a]"); if (!b) return; a = +b.dataset.a; $$(".aluno", elT).forEach((x) => x.setAttribute("aria-pressed", x === b)); det(); if (innerWidth < 1081) elD.scrollIntoView({ block: "center", behavior: parado ? "auto" : "smooth" }); });
  elD.addEventListener("click", (ev) => {
    const d = ev.target.closest("[data-d]")?.dataset.d; if (!d) return;
    if (d === "contestar" || d === "manter") { contestadas[chave()] = d === "contestar"; det(); $(`[data-d="${d === "contestar" ? "manter" : "contestar"}"]`, elD)?.focus({ preventScroll: true }); return; }
    if (d === "trocar") indices[chave()] = ((indices[chave()] || 0) + 1) % D.HABILIDADES[h].atividades.length; else decisoes[chave()] = d === "desfazer" ? null : d;
    det(); ($(d === "trocar" ? '[data-d="trocar"]' : ".feito", elD) || $(".b-sim", elD))?.focus({ preventScroll: true });
  });
}

/* ---------- atividade do estudante ---------- */
{
  const PARTES = [{ n: 8, certo: 6 }, { n: 12, certo: 9 }]; let k = 0, feito = false;
  const barra = $("#barra"), frac = $("#fracao"), pista = $("#pista"), btn = $("#conferir");
  const pintados = () => $$(".on", barra).length;
  const mostrar = () => { frac.innerHTML = `<i>${pintados()}</i><i>${PARTES[k].n}</i>`; };
  const montar = (on) => { barra.style.setProperty("--n", PARTES[k].n); barra.classList.remove("acertou"); barra.innerHTML = Array.from({ length: PARTES[k].n }, (_, i) => `<button type="button" class="${i < on ? "on" : ""}" aria-pressed="${i < on}" aria-label="Pedaço ${i + 1}"></button>`).join(""); mostrar(); };
  barra.addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (!b || feito) return; const on = b.classList.toggle("on"); b.setAttribute("aria-pressed", on); mostrar(); pista.textContent = "Compare onde cada barra termina."; });
  btn.addEventListener("click", () => {
    const { n, certo } = PARTES[k], q = pintados();
    if (feito) { k = (k + 1) % PARTES.length; feito = false; $("#tela-passo").textContent = `Parte ${k + 1} de 2`; montar(k ? 2 : 3); btn.textContent = "Conferir"; pista.textContent = k ? "Agora a barra tem 12 pedaços. O que muda?" : "Toque nos pedaços para pintar ou apagar."; return; }
    if (q === certo) { feito = true; barra.classList.add("acertou"); pista.textContent = k ? "Isso! 3/4, 6/8 e 9/12 ocupam o mesmo espaço. Atividade enviada." : "Isso! 6/8 e 3/4 ocupam o mesmo espaço."; btn.textContent = k ? "Recomeçar" : "Próxima parte"; }
    else pista.textContent = `Você pintou ${q}/${n}. ${q < certo ? "A barra de cima ainda vai mais longe." : "Agora passou da barra de cima."} Tente de novo.`;
  });
}

/* ---------- indicadores: os pontos andam de coluna ---------- */
{
  const corpo = $("#tab-ind"), leitura = $("#leitura-ind"), bot = $$(".chave button"); let m = 0, sel = 1;
  const marcar = () => { $$("tr", corpo).forEach((r) => { const on = +r.dataset.h === sel; r.classList.toggle("sel", on); $("button", r).setAttribute("aria-pressed", on); }); leitura.innerHTML = D.leituraIndicadores(sel); };
  function trocar(novoM) {
    if (novoM === m) return; m = novoM; bot.forEach((b) => b.setAttribute("aria-pressed", +b.dataset.m === m));
    const de = new Map(); $$("tr", corpo).forEach((r) => $$("[data-a]", r).forEach((i) => de.set(`${r.dataset.h}-${i.dataset.a}`, i.getBoundingClientRect())));
    corpo.innerHTML = D.tabelaIndicadores(m); marcar();
    if (parado) return;
    $$("tr", corpo).forEach((r) => $$("[data-a]", r).forEach((i, n) => { const x = de.get(`${r.dataset.h}-${i.dataset.a}`), y = i.getBoundingClientRect(); if (Math.abs(x.left - y.left) + Math.abs(x.top - y.top) > 1) i.animate([{ transform: `translate(${x.left - y.left}px,${x.top - y.top}px)` }, { transform: "none" }], { duration: 900, delay: n * 9, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }); }));
  }
  let mexeu = false;
  bot.forEach((b) => b.addEventListener("click", () => { mexeu = true; trocar(+b.dataset.m); }));
  corpo.addEventListener("click", (ev) => { const r = ev.target.closest("tr"); if (r) { sel = +r.dataset.h; mexeu = true; marcar(); } });
  marcar();
  if (!parado) new IntersectionObserver(([x], o) => { if (x.isIntersecting) { o.disconnect(); setTimeout(() => { if (!mexeu) trocar(1); }, 1300); } }, { threshold: .6 }).observe(corpo);
}
