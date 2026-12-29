# Nexo Aprendizagem: site conceito

Site conceito de uma plataforma que liga cada resposta do estudante à habilidade de Matemática por trás dela e ajuda o professor a decidir por onde seguir. Os mesmos 23 pontos que escrevem NEXO viram o mapa de habilidades conforme a página rola.

**[Abrir o site](https://joaopferreira7.github.io/nexo-conceito/)**

> **Projeto em fase de descoberta.** O nome é provisório e a plataforma ainda não existe. Não há escola parceira, piloto nem resultado medido. Telas, nomes de estudantes, respostas e indicadores são fictícios.

![A palavra NEXO gigante, feita de pontos ligados, com um bolo dentro da letra O](capturas/topo.jpg)

## As cenas

| | |
|---|---|
| ![Mapa escuro com o caminho entre habilidades em destaque](capturas/lacunas.jpg)<br>**Lacunas:** a dificuldade aparece num ponto, o começo pode estar em outro | ![Trilha de habilidades com brigadeiros, bolo, copos e jarra](capturas/trilha.jpg)<br>**Trilha:** um caminho sugerido, escolhido por quem ensina |
| ![Painel com habilidades, turma e respostas de uma estudante](capturas/professor.jpg)<br>**Professor:** abre as respostas, contesta a leitura e aceita, troca ou rejeita a sugestão | ![Quadro em que cada ponto é um estudante](capturas/indicadores.jpg)<br>**Indicadores:** cada ponto é um estudante que muda de coluna entre duas avaliações |

## Como abrir

Baixe a pasta e abra o `index.html` com dois cliques. Não há nada para instalar.

Para mudar o código, edite `app.js`, `mapa.js` ou `dados.js` e gere o `nexo.js`, que é o arquivo que a página usa:

```bash
npm install
npm run montar
```

## Como foi feito

- **HTML, CSS e JavaScript puros**, sem framework nem biblioteca. O esbuild só junta os arquivos.
- **Uma geometria só:** os pontos das letras e os do mapa são os mesmos, em SVG, e a rolagem leva cada um de um lugar ao outro.
- **Forma e cor juntas:** cada estado de evidência tem um desenho próprio, então a leitura não depende só da cor.
- **Telas que funcionam:** o painel, a atividade de frações e o quadro de indicadores respondem a clique e teclado.
- **Acessibilidade:** há uma versão parada completa para quem usa "reduzir movimento" ou navega sem JavaScript.

O código foi escrito com apoio de IA. Testado no Chrome, em computador e em celular simulado.

## Créditos

- **Fotos:** ilustrativas, geradas por IA. Não mostram escola nem pessoas reais.
- **Fontes:** [Gabarito](https://github.com/naipefoundry/gabarito) ([licença](fontes/OFL-gabarito.txt)) e [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next) ([licença](fontes/OFL-atkinson-hyperlegible-next.txt)), sob a SIL Open Font License 1.1.
