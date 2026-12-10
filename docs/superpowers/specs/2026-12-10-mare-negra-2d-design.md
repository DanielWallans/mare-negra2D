# Maré Negra 2D: design

## Intenção
Daniel terminou um plano de 30 dias de Java com um RPG de texto, a Forja (`C:\Users\User\Desktop\Estudo\mare-negra\Mare - Negra`). Ele quer um **antes e depois** para mostrar: o mesmo mundo, agora com cara. A Forja é o "antes" e não pode ser tocada. Este projeto é o "depois". Prazo: **18/12/2026** (viagem). Em janeiro ele volta para Java voltado para empresas.

## Escopo
Uma fatia jogável: **a Taverna** e **a luta com o Kraken**.

### Metas
- Visão **de cima, em 3/4** (inclinada), andar com **WASD** nas 4 direções, câmera seguindo o capitão.
- Clima **escuro, desenhado à mão** (azul-petróleo, âmbar, tinta). Referências apenas de gênero e clima: um jogo de exploração de cima com raiz em RPG de mesa e um metroidvania de traço à mão. Nada copiado: personagens, arte e enredo são da Maré Negra.
- Mecânica de **RPG de mesa**: o D20 rola na tela e decide o turno.
- Funciona no navegador do PC e vira um link.

### Fora do escopo
- Os outros 12 caminhos da Forja, save, controles de toque, som (opcional no fim se sobrar tempo).
- Entrar no diário de bordo dos 30 dias.

### Anti-metas (seria fracasso mesmo funcionando)
- Arte com estilos diferentes entre personagens e cenários.
- Parecer um template genérico ou um clone de outro jogo.
- Não ficar pronto até o dia 18.

## Abordagens consideradas
| Abordagem | Troca | Decisão |
|---|---|---|
| **Phaser 3 + Vite, JavaScript** | cenas, câmera, física arcade e animação prontas; vira link estático | **escolhida** (Claude decidiu; Daniel delegou o "como") |
| Canvas puro | tudo na mão (câmera, colisão); gasta dias | descartada |
| Godot | ótimo motor, mas depende do editor; difícil de montar por aqui | descartada |
| Java (libGDX) | mantém Java, mas montagem pesada e só roda no PC | descartada pelo prazo |

## Como funciona

### Personagem e números (vindos da Forja)
- Capitão: nome digitado na tela de título, **Vida 20, Ouro 50, Astúcia 3**, classe Trapaceiro dos Mares.
- Rum: custa 5 de ouro, +5 de vida, limite 100.

### Cena 1: Título
Nome do jogo, campo para o nome do capitão, "Zarpar".

### Cena 2: Taverna (andável)
- Fundo: uma pintura inteira da taverna vista de cima. Colisões invisíveis (retângulos) para paredes, balcão e mesas.
- Interações com **[E]** ao chegar perto:
  - **Taverneiro**: diálogo com retrato grande.
  - **Barril de rum**: compra rum (regra acima).
  - **Quadro de missões**: cartaz do Kraken.
  - **Porta**: vai para o Cais.
- Caixa de diálogo: retrato à esquerda, nome, texto que aparece letra a letra, avançar com E ou Espaço.
- HUD discreto: vida, ouro.

### Cena 3: Cais (andável)
- Fundo noturno do cais visto de cima. Ao chegar na ponta, a câmera treme, tentáculos sobem e começa a luta.

### Cena 4: Luta (modo mesa)
Sobreposição por cima do cais. Regras iguais à Forja:
- Kraken: **Vida 30**.
- **Atacar**: rola D20 + 7 (bônus de conhecimento). Se ≥ 15, acerta e rola **D8** de dano; senão erra.
- **Defender**: no próximo ataque do Kraken, o acerto dele precisa de 14 em vez de 10 (decisão do Claude, nova).
- **Rum**: regra do rum, gasta o turno.
- **Fugir**: D20 + Astúcia ≥ 12 volta ao cais (decisão do Claude, nova).
- Turno do Kraken: D20 ≥ 10 acerta, dano **D6**.
- Dado mostrado grande, rolando, com o resultado e a soma.
- Vitória: +100 ouro, "Tentáculo do Kraken" como troféu. Derrota: texto de fim de jogo da Forja ("7 dividido por 2 é 3, marujo. O Kraken nunca esquece.") e voltar à taverna.

### Cena 5: Antes e depois
Depois da vitória: à esquerda o texto da Forja (trecho real da luta no terminal), à direita uma captura/arte da cena nova.

## Arte (OpenArt)
- Cenários: taverna de cima e cais noturno de cima, estilo tinta desenhada à mão, paleta fixa.
- Retratos: capitão, taverneiro, Kraken.
- Personagens no mapa: pequenos, vistos de cima. Começam com um quadro só, virando de lado, balanço ao andar e sombra. Se o OpenArt acertar uma folha de animação, troca.
- Mesmo prompt-base de estilo em todas as imagens, para manter a coerência.
- Até a arte ficar pronta, formas simples como placeholder.

## Onde fica
- Código: `C:\Users\User\Desktop\Estudo\mare-negra-2d`, git próprio.
- Publicação (no fim): build estático; destino decidido na última etapa (repositório próprio na Vercel ou pasta `/jogo` no site do mapa).

## Deixado para quem constrói
Estrutura de arquivos, tamanhos de tela e de colisão, fontes, efeitos de luz, ritmo do texto.
