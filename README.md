# Maré Negra 2D

O "depois" da Maré Negra. O "antes" é a Forja, um RPG de texto que escrevi em Java em 30 dias de estudo ([Mare-Negra](https://github.com/DanielWallans/Mare-Negra)).

Aqui o mesmo mundo ganha cara: pixel art vista de cima, andar com WASD pela taverna Âncora Torta e pelo cais de Sal Negro, conversar com quem sobrou no porto e enfrentar o Kraken por turnos, com os dados girando na tela, como numa mesa de RPG.

## A história
Três noites atrás, a maré de Sal Negro ficou preta. Os barcos começaram a sumir, e na quarta noite um tentáculo partiu o seu navio, a Gaivota, ao meio. Você foi o único que a água devolveu. Na taverna, Bartolomeu oferece uma recompensa, Anne conhece os hábitos do bicho e o velho Barbacinza sabe como chamá-lo.

## Como jogar
- **WASD** ou setas: andar (**Shift** corre)
- **E**, Espaço ou Enter: conversar, interagir e avançar os diálogos
- Na luta: **1** Atacar, **2** Defender, **3** Rum, **4** Fugir

## Regras de mesa (as mesmas da Forja)
- Capitão: Vida 20, Ouro 50, Astúcia 3
- Atacar: D20 + 7, precisa de 15. Acertou, rola D8 de dano
- Kraken: 30 de vida. Acerta com D20 ≥ 10 (≥ 14 se você defendeu), dano D6
- Rum: 5 de ouro, +5 de vida, até 100
- Fugir: D20 + Astúcia, precisa de 12

## O que tem por dentro
- Toda a arte é desenhada em código, pixel por pixel (tiles, personagens, retratos, móveis, o Kraken)
- Dados D6, D8 e D20 em 3D de verdade, girando e parando no resultado
- Ciclo de dia e noite de 20 minutos (10 de dia, 10 de noite) feito com shader, com luz quente de velas, lareira e lanternas
- Jogo salvo no navegador: dá para continuar de onde parou

## Rodar no PC
```
npm install
npm run dev
npm test
```

Feito com Phaser 3 e Vite.
