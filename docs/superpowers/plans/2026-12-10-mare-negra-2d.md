# Maré Negra 2D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uma fatia jogável no navegador, vista de cima em 3/4: andar pela Taverna com WASD, interagir, ir ao Cais e lutar com o Kraken por turnos com D20, e terminar num quadro de antes e depois.

**Architecture:** Phaser 3 com cenas separadas (Titulo, Taverna, Cais, Luta, AntesDepois). As regras de mesa ficam num módulo puro (`src/regras.js`), sem Phaser, testado com Vitest. O estado do capitão vive no registry do Phaser e passa entre cenas.

**Tech Stack:** Vite 6, Phaser 3.90, Vitest 3, JavaScript (ES modules).

**Spec:** `docs/superpowers/specs/2026-12-10-mare-negra-2d-design.md`

## Global Constraints
- A Forja (`C:\Users\User\Desktop\Estudo\mare-negra\Mare - Negra`) não é tocada.
- Capitão começa com Vida 20, Ouro 50, Astúcia 3, classe "Trapaceiro dos Mares".
- Rum: 5 de ouro, +5 de vida, limite 100; com vida ≥ 100 recusa sem cobrar.
- Kraken: Vida 30. Ataque do jogador: D20 + 7 ≥ 15 acerta, dano D8. Kraken: D20 ≥ 10 acerta (≥ 14 se o jogador defendeu), dano D6. Fugir: D20 + Astúcia ≥ 12.
- Vitória: +100 ouro e "Tentáculo do Kraken". Derrota: texto "7 dividido por 2 é 3, marujo. O Kraken nunca esquece." e volta à Taverna.
- Controles: WASD anda, E interage, Espaço/E avança diálogo.
- Textos em português, o narrador é "o Narrador". Nada de personagens ou arte de outros jogos.
- Nada vai para o diário de bordo.

## Review Focus
- Diálogo aberto e o jogador aperta WASD: o capitão não pode andar por baixo da caixa.
- Apertar E várias vezes rápido no Kraken: a luta não pode abrir duas vezes.
- Botões da luta clicados durante a animação do dado: o turno não pode rodar duas vezes.
- Vida do capitão ≤ 0 ao voltar para a Taverna: ele volta com a vida restaurada para 20, não negativa.
- Nome do capitão vazio na tela de título: usa "Capitão".

---

### Task 1: Projeto, regras de mesa e tela de título

**Files:**
- Create: `package.json`, `index.html`, `vite.config.js`, `src/main.js`, `src/cenas/Titulo.js`, `src/regras.js`, `tests/regras.test.js`, `.gitignore` (node_modules, dist)

**Interfaces:**
- Produces (`src/regras.js`, todas puras, `rng` opcional `() => number` em [0,1)):
  - `rolar(lados, rng) -> number` (1..lados)
  - `novoCapitao(nome) -> {nome, vida:20, ouro:50, astucia:3, bau:[]}` (nome vazio vira "Capitão")
  - `beberRum(cap) -> {cap, msg}` (regra do rum)
  - `ataqueJogador(rng) -> {d20, total, acertou, dano}`
  - `ataqueKraken(defendeu, rng) -> {d20, acertou, dano}`
  - `tentarFuga(astucia, rng) -> {d20, total, fugiu}`
  - Constantes: `KRAKEN_VIDA = 30`
- Produces: cena `"Titulo"` grava `this.registry.set("cap", novoCapitao(nome))` e inicia `"Taverna"`.

- [ ] **Step 1: Criar o projeto** — `npm init -y`, instalar `phaser@3.90.0`, `vite@6`, `vitest@3`; scripts `dev`, `build`, `test`.
- [ ] **Step 2: Testes que falham** em `tests/regras.test.js`, com `rng` fixo:
  - `rolar(20, () => 0) === 1` e `rolar(20, () => 0.999) === 20`
  - `novoCapitao("")` tem nome "Capitão", vida 20, ouro 50, astucia 3
  - `beberRum({vida:98, ouro:10})` → vida 100, ouro 5
  - `beberRum({vida:100, ouro:10})` → vida 100, ouro 10 (recusa)
  - `beberRum({vida:50, ouro:4})` → sem mudança
  - `ataqueJogador` com d20 = 8 → total 15, acertou true; com d20 = 7 → acertou false, dano 0
  - `ataqueKraken(false)` com d20 = 10 acerta; `ataqueKraken(true)` com d20 = 13 erra, 14 acerta
  - `tentarFuga(3)` com d20 = 9 foge; d20 = 8 não
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** Implementar `src/regras.js`.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** `src/main.js` (Phaser 960×540, `pixelArt: false`, física arcade, escala FIT) e cena `Titulo`: nome do jogo, campo de texto (input DOM), botão "Zarpar".
- [ ] **Step 7:** `npm run dev`, abrir no navegador: título aparece, Zarpar inicia a Taverna (cena vazia por enquanto).
- [ ] **Step 8:** Commit `"Projeto, regras de mesa e titulo"`.

### Task 2: Taverna andável

**Files:**
- Create: `src/cenas/Taverna.js`, `src/sistemas/Capitao.js`, `src/sistemas/Hud.js`

**Interfaces:**
- Consumes: registry `"cap"`.
- Produces: `criarCapitao(cena, x, y) -> Phaser.Physics.Arcade.Sprite` com `atualizar(teclas, bloqueado:boolean)`; `criarHud(cena) -> {atualizar(cap)}`.

- [ ] **Step 1:** Taverna 1600×1000 com fundo placeholder (retângulos de madeira escura), colisores estáticos para paredes, balcão e 3 mesas.
- [ ] **Step 2:** Capitão placeholder (círculo com sombra), velocidade 160, WASD, diagonal normalizada, `flipX` pela direção, balanço leve ao andar.
- [ ] **Step 3:** Câmera segue com lerp 0.1, limites do mundo.
- [ ] **Step 4:** HUD fixo: vida e ouro.
- [ ] **Step 5:** Verificar no navegador: anda nas 4 direções, não atravessa mesas, câmera segue.
- [ ] **Step 6:** Commit `"Taverna andavel"`.

### Task 3: Interações e diálogo

**Files:**
- Create: `src/sistemas/Dialogo.js`, `src/sistemas/Interacoes.js`
- Modify: `src/cenas/Taverna.js`

**Interfaces:**
- Produces: `criarDialogo(cena) -> {abrir(falas:[{quem, retrato, texto}], aoFim?), aberto:boolean}`; `criarInteracoes(cena, capitao, alvos:[{x,y,raio,rotulo,acao}])` mostra "[E] rotulo" no mais próximo.

- [ ] **Step 1:** Caixa de diálogo: retrato à esquerda, nome, texto letra a letra; E/Espaço completa ou avança.
- [ ] **Step 2:** Enquanto `aberto`, o capitão não anda (Review Focus 1).
- [ ] **Step 3:** Alvos na Taverna: Taverneiro (diálogo), Barril de rum (`beberRum` + atualiza HUD + fala com a `msg`), Quadro de missões (cartaz do Kraken), Porta (inicia `"Cais"`).
- [ ] **Step 4:** Verificar: as 4 interações funcionam; rum com 100 de vida recusa sem cobrar.
- [ ] **Step 5:** Commit `"Interacoes e dialogo na taverna"`.

### Task 4: Cais e a luta

**Files:**
- Create: `src/cenas/Cais.js`, `src/cenas/Luta.js`

**Interfaces:**
- Consumes: `regras.js`, `Capitao`, `Dialogo`, `Hud`.
- Produces: cena `"Luta"` lançada por cima do Cais com `scene.launch("Luta")` + `scene.pause("Cais")`; ao fim emite vitória (inicia `"AntesDepois"`) ou derrota (restaura vida 20 e inicia `"Taverna"`).

- [ ] **Step 1:** Cais 1400×900 noturno placeholder; zona na ponta. Ao entrar: tremor de câmera 600 ms, diálogo do Narrador ("As águas borbulham..."), depois abre a luta uma vez só (flag; Review Focus 2).
- [ ] **Step 2:** Luta: barras de vida (capitão, Kraken 30), botões Atacar, Defender, Rum, Fugir; D20 grande que gira ~700 ms e mostra resultado e soma. Botões desligados durante a animação e o turno do Kraken (Review Focus 3).
- [ ] **Step 3:** Turno conforme Global Constraints; registro das últimas 3 linhas do Narrador.
- [ ] **Step 4:** Fim: vitória dá +100 ouro e o troféu; derrota mostra o texto final e volta à Taverna com vida 20 (Review Focus 4).
- [ ] **Step 5:** Verificar: jogar até vencer e até perder; Fugir volta ao cais.
- [ ] **Step 6:** Commit `"Cais e luta com o Kraken"`.

### Task 5: Arte

**Files:**
- Create: `public/arte/taverna.png`, `cais.png`, `capitao.png`, `taverneiro.png`, `kraken.png`, `retrato-capitao.png`, `retrato-taverneiro.png`, `retrato-kraken.png`, `docs/arte-prompts.md`
- Modify: cenas, para carregar as imagens no `preload` e trocar os placeholders.

- [ ] **Step 1:** Prompt-base de estilo único (tinta desenhada à mão, sombrio, azul-petróleo e âmbar, vista de cima 3/4) em `docs/arte-prompts.md`.
- [ ] **Step 2:** Gerar no OpenArt os cenários e retratos; mostrar ao Daniel e refazer o que ele não aprovar.
- [ ] **Step 3:** Ajustar colisores ao desenho novo da taverna e do cais.
- [ ] **Step 4:** Verificar no navegador: estilo coerente, colisões batem com o desenho.
- [ ] **Step 5:** Commit `"Arte do jogo"`.

### Task 6: Antes e depois, e publicação

**Files:**
- Create: `src/cenas/AntesDepois.js`, `public/arte/antes.png` (print do terminal da Forja na luta do Kraken)

- [ ] **Step 1:** Tela dividida: à esquerda o print do terminal, à direita uma imagem da luta nova; título "Antes e depois"; botão "Jogar de novo".
- [ ] **Step 2:** `npm test` e `npm run build` → sem erros; `npm run preview` abre e joga do título ao fim.
- [ ] **Step 3:** Publicar o `dist` (destino escolhido com o Daniel na hora).
- [ ] **Step 4:** Commit `"Antes e depois e build"`.
