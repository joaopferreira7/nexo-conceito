// Grava no index.html as figuras paradas (sem JavaScript / movimento reduzido). Rode depois de mexer em mapa.js.
import fs from "node:fs";
import { figura, palavraParada } from "./mapa.js";
let h = fs.readFileSync("index.html", "utf8");
const por = (nome, svg) => { h = h.replace(new RegExp(`<!-- ${nome} -->[\\s\\S]*?<!-- /${nome} -->`, "g"), `<!-- ${nome} -->${svg}<!-- /${nome} -->`); };
por("palavra", palavraParada());
[1, 2, 3, 4].forEach((n) => por(`fig${n}`, figura(n)));
fs.writeFileSync("index.html", h);
console.log("figuras paradas gravadas");
import * as D from "./dados.js";
h = fs.readFileSync("index.html", "utf8");
const { h: sh, a: sa } = D.SELECAO_INICIAL;
por("comparar", D.comparar());
por("lacuna", D.lacuna());
por("legenda", D.legenda());
por("habilidades", D.listaHabilidades(sh));
por("turma", D.turma(sh, sa));
por("detalhe", D.detalhe(sh, sa));
por("indicadores", D.tabelaIndicadores(0));
por("leitura", D.leituraIndicadores(1));
// imagens: usa a gerada (img/nome.webp) quando existe; senão, o desenho vetorial
const tem = (n) => fs.existsSync(`img/${n}.webp`);
h = h.replace(/img\/([a-z]+)\.(svg|webp)/g, (_, n) => `img/${n}.${tem(n) ? "webp" : "svg"}`);
por("foto", tem("sala") ? '<img class="sala-foto" src="img/sala.webp" alt="" width="1920" height="1080" loading="lazy">' : "");
h = h.replace(/class="sala(?: com-foto)?" id="sala"/, `class="sala${tem("sala") ? " com-foto" : ""}" id="sala"`);
por("credito", ["fracoes", "sala"].some(tem) ? "Fotos ilustrativas geradas por IA. Não mostram escola nem pessoas reais." : "Ilustrações próprias.");
fs.writeFileSync("index.html", h);
await (await import("esbuild")).build({ entryPoints: ["app.js"], bundle: true, minify: true, charset: "utf8", outfile: "nexo.js" });
console.log("telas da demonstração gravadas");
