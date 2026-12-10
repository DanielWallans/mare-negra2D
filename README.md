# Maré Negra 2D

O "depois" da Maré Negra. O "antes" é a Forja, um RPG de texto que escrevi em Java em 30 dias de estudo ([Mare-Negra](https://github.com/DanielWallans/Mare-Negra)).

Aqui o mesmo mundo ganha cara: visão de cima, andar com WASD pela taverna e pelo cais, e a luta com o Kraken por turnos, com o D20 rolando na tela, como num RPG de mesa.

## Como jogar
- **WASD** anda
- **E** interage (taverneiro, rum, quadro de missões, porta) e avança os diálogos
- Na luta: **1** Atacar, **2** Defender, **3** Rum, **4** Fugir

## Regras de mesa (as mesmas da Forja)
- Capitão: Vida 20, Ouro 50, Astúcia 3
- Atacar: D20 + 7, precisa de 15. Acertou, rola D8 de dano
- Kraken: 30 de vida. Acerta com D20 ≥ 10 (≥ 14 se você defendeu), dano D6
- Rum: 5 de ouro, +5 de vida, até 100

## Rodar no PC
```
npm install
npm run dev
npm test
```

Feito com Phaser 3 e Vite. Arte gerada no OpenArt.
