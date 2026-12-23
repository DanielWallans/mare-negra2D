// Todo o texto do jogo fica aqui: fácil de revisar e mudar.

export const PROLOGO = [
  "Três noites atrás, a maré ficou preta.",
  "Primeiro sumiram os peixes. Depois, os barcos.",
  "Na quarta noite, um tentáculo do tamanho de um mastro partiu o seu navio, a Gaivota, ao meio.",
  "Você foi o único que a água devolveu.",
  "Agora você está em Sal Negro, um porto que já desistiu do mar...",
  "...e a única luz acesa na rua é a da taverna Âncora Torta.",
];

export const EPILOGO = [
  "O Kraken afunda devagar, e a água preta vai junto com ele.",
  "Quando o sol nasce, a maré de Sal Negro está azul de novo.",
  "Bartolomeu paga a recompensa e manda pintar o seu nome na parede da Âncora Torta.",
  "Anne já anda procurando um navio novo para você.",
  "E o velho Barbacinza jura, para quem quiser ouvir, que sempre soube.",
];

const T = "retrato-taverneiro", A = "retrato-anne", B = "retrato-barbacinza", N = "Narrador";
const R = "retrato-garcom", C = "retrato-bebado", P = "retrato-pescador", V = "retrato-vigia";

export const FALAS = {
  entrada: [
    { quem: N, texto: "A Âncora Torta cheira a rum, a madeira molhada e a medo. Quase ninguém olha quando você entra." },
  ],
  taverneiroPrimeira: (nome) => [
    { quem: "Bartolomeu", retrato: T, texto: `Mais um náufrago... Hm? Você é ${nome}, da Gaivota? Pensei que o mar tivesse te levado também.` },
    { quem: "Bartolomeu", retrato: T, texto: "Senta, senta. Aqui ninguém pergunta nada, só bebe. Sobrou pouca gente com coragem de sair na rua." },
  ],
  taverneiroMenu: { quem: "Bartolomeu", retrato: T, texto: "O que vai ser, capitão?" },
  taverneiroBoato: [
    { quem: "Bartolomeu", retrato: T, texto: "A maré escureceu no mesmo dia em que o farol apagou. Desde então, o bicho fica lá na ponta do píer, esperando." },
    { quem: "Bartolomeu", retrato: T, texto: "Coloquei uma recompensa no quadro. Cem moedas de ouro para quem mandar aquela coisa de volta para o fundo." },
  ],
  taverneiroTchau: [{ quem: "Bartolomeu", retrato: T, texto: "Volta inteiro, ouviu? Cliente morto não paga a conta." }],

  anne: [
    { quem: "Anne", retrato: A, texto: "Você é o capitão da Gaivota. Eu vi o navio afundar do farol. Sinto muito." },
    { quem: "Anne", retrato: A, texto: "Eu sou navegadora. Passei a semana observando o bicho: ele não é rápido, mas acerta forte quando você fica parado." },
    { quem: "Anne", retrato: A, texto: "Se a coisa apertar, se defenda. Ele erra muito mais quando você está com a guarda alta." },
  ],
  // depois da primeira conversa, a fala muda conforme a história (veja sistemas/Falas.js)
  anneDepois: {
    comeco: [
      [{ quem: "Anne", retrato: A, texto: "Guarda alta, capitão. E se a vida estiver baixa, o rum do Bartolomeu é ruim, mas funciona." }],
    ],
    tentaculo: [
      [{ quem: "Anne", retrato: A, texto: "Eu vi do farol, capitão. Você cortou um braço dele. Agora o bicho sabe que você existe." }],
      [{ quem: "Anne", retrato: A, texto: "Aquele tentáculo era só o aviso. O Kraken aguenta muito mais e bate mais forte. Encha a vida antes de tocar o sino." }],
    ],
    derrota: [
      [{ quem: "Anne", retrato: A, texto: "Você voltou respirando. Isso já é mais do que a maioria consegue. Da próxima vez, levante a guarda antes de a vida ficar baixa." }],
      [{ quem: "Anne", retrato: A, texto: "Não tem vergonha em fugir, capitão. Navio parado no porto ainda navega. Navio no fundo, não." }],
    ],
  },

  barbacinza: [
    { quem: "Barbacinza", retrato: B, texto: "Heh. Sentou perto do fogo, sentou perto de mim. Quer ouvir uma história de velho?" },
    { quem: "Barbacinza", retrato: B, texto: "Quando eu era grumete, a maré também ficou preta. O Kraken subia toda noite, até alguém ter a coragem de chamá-lo." },
    { quem: "Barbacinza", retrato: B, texto: "Na ponta do píer tem um sino velho. Toque, e ele vem. Não toque se não estiver pronto." },
  ],
  barbacinzaDepois: {
    comeco: [
      [{ quem: "Barbacinza", retrato: B, texto: "O sino, garoto. Na ponta do píer. E não esqueça: quem foge também vive para lutar outro dia." }],
    ],
    tentaculo: [
      [{ quem: "Barbacinza", retrato: B, texto: "Heh. Cortou um dedo dele, foi? No meu tempo, quem fazia isso ganhava rum de graça. E um inimigo para a vida toda." }],
      [{ quem: "Barbacinza", retrato: B, texto: "O caminho até o sino está livre, garoto. Mas repare no silêncio da água. Ele está escutando." }],
    ],
    derrota: [
      [{ quem: "Barbacinza", retrato: B, texto: "O mar te cuspiu de volta duas vezes, garoto. Ou ele não gosta do seu gosto, ou ainda quer alguma coisa de você." }],
      [{ quem: "Barbacinza", retrato: B, texto: "Quem chamou o bicho no meu tempo também apanhou primeiro. Ninguém conta essa parte da história." }],
    ],
  },

  quadro: [
    { quem: N, texto: "PROCURA-SE: o Kraken da Maré Negra. Recompensa: 100 moedas de ouro. Falar com Bartolomeu." },
    { quem: N, texto: "Embaixo, alguém rabiscou à faca: \"Ele odeia o sino.\"" },
  ],
  lareira: [{ quem: N, texto: "O fogo estala. Por um momento, o frio do mar sai dos seus ossos." }],
  barril: [{ quem: N, texto: "Um barril com uma caveira pintada. Melhor não perguntar o que tem dentro." }],
  estante: [{ quem: N, texto: "Garrafas de todas as cores. Metade está vazia, a outra metade não deveria estar cheia." }],

  derrota: [
    { quem: N, texto: "Você acorda num canto da taverna, encharcado e dolorido. Alguém te arrastou do píer." },
    { quem: "Bartolomeu", retrato: T, texto: "Achei que você já era. Descanse um pouco, e da próxima vez, beba antes de ir." },
  ],

  caisEntrada: [{ quem: N, texto: "Lá fora, o mar é uma mancha de tinta. No fim do píer, perto do sino, a água borbulha." }],
  caisNoite: [{ quem: N, texto: "A noite caiu. As lanternas do píer tremem, e a água borbulha mais forte." }],
  bote: [{ quem: N, texto: "Um bote meio afundado. O nome pintado no casco já sumiu." }],
  // gente da taverna e do cais: cada conversa sorteia uma fala do momento da história
  garcom: {
    comeco: [
      [{ quem: "Rosa", retrato: "retrato-garcom", texto: "Mais um? Bartolomeu cobra, eu só carrego. E carrego rápido, que essa gente não gosta de esperar." }],
      [{ quem: "Rosa", retrato: "retrato-garcom", texto: "Desde que a maré ficou preta, ninguém pede peixe. Só rum. Muito rum." }],
      [{ quem: "Rosa", retrato: "retrato-garcom", texto: "O velho Barbacinza sabe mais do que conta. Pague uma bebida pra ele e escute." }],
    ],
    favor: [
      [{ quem: "Rosa", retrato: R, texto: "Olha quem chegou, o meu cobrador preferido! Se sobrar sopa, a primeira tigela é sua." }],
      [{ quem: "Rosa", retrato: R, texto: "Ainda está com o dente do Caolho? Guarda bem. Foi a única conta que ele pagou na vida." }],
    ],
    tentaculo: [
      [{ quem: "Rosa", retrato: R, texto: "O povo só fala de você, capitão. Hoje até deixaram gorjeta. Isso nunca aconteceu aqui." }],
      [{ quem: "Rosa", retrato: R, texto: "É verdade que você venceu um tentáculo no píer? Limpa as botas antes de entrar, então." }],
    ],
    derrota: [
      [{ quem: "Rosa", retrato: R, texto: "Te trouxeram pingando, capitão. Senta, que hoje o rum eu carrego devagar." }],
      [{ quem: "Rosa", retrato: R, texto: "Passei a noite secando o chão onde te deitaram. Vê se da próxima vez volta andando." }],
    ],
  },
  bebado: {
    comeco: [
      [{ quem: "Marujo Caolho", retrato: "retrato-bebado", texto: "Eu vi... hic... eu vi um olho amarelo do tamanho de uma vela grande. Ninguém acredita!" }],
      [{ quem: "Marujo Caolho", retrato: "retrato-bebado", texto: "Não toca o sino, capitão. Não toca. Quem toca o sino... hic... acorda o que dorme." }],
      [{ quem: "Marujo Caolho", retrato: "retrato-bebado", texto: "Perdi o olho numa briga. Ou foi numa aposta? Bah. Mais uma caneca!" }],
    ],
    tentaculo: [
      [{ quem: "Marujo Caolho", retrato: C, texto: "Eu disse! Eu disse que tinha um bicho! Hic... agora todo mundo acredita, e ninguém me paga uma caneca." }],
      [{ quem: "Marujo Caolho", retrato: C, texto: "Você venceu um braço dele? Hic... faltam os outros. Eu contei uma vez, mas dormi no sete." }],
    ],
    derrota: [
      [{ quem: "Marujo Caolho", retrato: C, texto: "Hic... você também viu o olho amarelo, não viu? Bem-vindo ao clube, capitão. A gente bebe." }],
      [{ quem: "Marujo Caolho", retrato: C, texto: "Caiu e levantou. Eu só caio. Hic... um brinde a você!" }],
    ],
  },
  pescador: {
    comeco: [
      [{ quem: "Tomé, o pescador", retrato: "retrato-pescador", texto: "Três noites sem um peixe. A água tá quente e escura, que nem sopa de tinta." }],
      [{ quem: "Tomé, o pescador", retrato: "retrato-pescador", texto: "Às vezes a linha puxa sozinha. Forte. Aí eu corto e finjo que não vi nada." }],
      [{ quem: "Tomé, o pescador", retrato: "retrato-pescador", texto: "Se for pro mar, capitão, leve sal no bolso. Dizem que o bicho não gosta." }],
    ],
    favor: [
      [{ quem: "Tomé, o pescador", retrato: P, texto: "Cuida bem do arpão, capitão. Ele era do meu pai. Nunca errou um peixe grande." }],
      [{ quem: "Tomé, o pescador", retrato: P, texto: "Você foi o único que parou para me ajudar. Pescador não esquece dessas coisas." }],
    ],
    tentaculo: [
      [{ quem: "Tomé, o pescador", retrato: P, texto: "Eu vi tudo daqui, capitão. Fiquei tão parado que até a linha parou de tremer." }],
      [{ quem: "Tomé, o pescador", retrato: P, texto: "Depois que você venceu aquilo, senti um peixe beliscar. Um só. Mas era peixe!" }],
    ],
    derrota: [
      [{ quem: "Tomé, o pescador", retrato: P, texto: "Vi você cair, capitão. Gritei pelo vigia o mais alto que pude. Ainda bem que ele corre." }],
      [{ quem: "Tomé, o pescador", retrato: P, texto: "Se for tentar de novo, vá descansado. A água não tem pressa nenhuma." }],
    ],
  },
  vigia: {
    comeco: [
      [{ quem: "Vigia Dorival", retrato: "retrato-vigia", texto: "Ronda da noite. Lanterna acesa, olho aberto e distância da ponta do píer." }],
      [{ quem: "Vigia Dorival", retrato: "retrato-vigia", texto: "Ontem as bolhas chegaram até a escada do cais. Nunca tinham vindo tão perto." }],
      [{ quem: "Vigia Dorival", retrato: "retrato-vigia", texto: "Se ouvir o sino, corra pra taverna. É o que todo mundo faz." }],
    ],
    tentaculo: [
      [{ quem: "Vigia Dorival", retrato: V, texto: "Foi você que fez aquele barulho no píer? A água recuou dois degraus." }],
      [{ quem: "Vigia Dorival", retrato: V, texto: "O píer está livre até o sino. Eu é que não vou lá conferir." }],
    ],
    derrota: [
      [{ quem: "Vigia Dorival", retrato: V, texto: "Fui eu que te arrastei do píer. Você é mais pesado do que parece, capitão." }],
      [{ quem: "Vigia Dorival", retrato: V, texto: "Se for voltar lá, me avisa. Assim eu já deixo a lanterna por perto." }],
    ],
  },

  // missões: a conta da Rosa e o arpão do Tomé
  missoes: {
    rosaPede: [
      { quem: "Rosa", retrato: R, texto: "Capitão, posso te pedir um favor? O Marujo Caolho bebe fiado faz uma semana. Já me deve dez moedas." },
    ],
    rosaPergunta: { quem: "Rosa", retrato: R, texto: "Comigo ele só ri. Com você, talvez ele pague. Cobra ele pra mim? Em troca te dou um prato de sopa quente." },
    rosaAceitou: [{ quem: "Rosa", retrato: R, texto: "Obrigada! Ele fica encostado no balcão, balançando. Não tem como errar." }],
    rosaRecusou: [{ quem: "Rosa", retrato: R, texto: "Tudo bem. Se mudar de ideia, a sopa continua no fogo." }],
    rosaEsperando: [{ quem: "Rosa", retrato: R, texto: "E aí, cobrou o Caolho? Ele tá no balcão, de onde nunca sai." }],
    rosaSopa: [
      { quem: "Rosa", retrato: R, texto: "Ele te deu um dente de tubarão em vez de dinheiro? Bem a cara dele..." },
      { quem: "Rosa", retrato: R, texto: "Fica com o dente, capitão. E toma, sopa de peixe. Feita com o último peixe de Sal Negro." },
      { quem: N, texto: "A sopa esquenta até a alma. Vida +10." },
    ],
    marujoPaga: [
      { quem: "Marujo Caolho", retrato: C, texto: "A Rosa te mandou? Hic... dez moedas eu não tenho. Mas tenho isso aqui." },
      { quem: "Marujo Caolho", retrato: C, texto: "Um dente de tubarão. Dá sorte pra quem precisa correr. Leva pra ela e diz que eu paguei, tá?" },
      { quem: N, texto: "Você ganhou o Amuleto de dente de tubarão. Astúcia +2: fica mais fácil fugir da luta." },
    ],
    tomePede: [
      { quem: "Tomé, o pescador", retrato: P, texto: "Capitão... ontem a água borbulhou do meu lado e eu saí correndo. Deixei cair meu arpão em algum lugar da rua." },
    ],
    tomePergunta: { quem: "Tomé, o pescador", retrato: P, texto: "Tenho vergonha de procurar sozinho, com aquele bicho ali embaixo. Se achar, traz pra mim?" },
    tomeAceitou: [{ quem: "Tomé, o pescador", retrato: P, texto: "Obrigado. O vigia anda a rua toda com a lanterna. Se alguém viu, foi ele." }],
    tomeRecusou: [{ quem: "Tomé, o pescador", retrato: P, texto: "Entendo. Ninguém quer ficar muito tempo na rua hoje." }],
    tomeEsperando: [{ quem: "Tomé, o pescador", retrato: P, texto: "Nada do arpão? Pergunta pro vigia, ele faz a ronda pela rua." }],
    vigiaAchou: [
      { quem: "Vigia Dorival", retrato: V, texto: "Um arpão? Achei um caído perto do poço, na ronda de ontem. Tava guardando aqui." },
      { quem: "Vigia Dorival", retrato: V, texto: "É do Tomé? Então leva pra ele. E diz pra ele parar de largar as coisas na rua." },
      { quem: N, texto: "Você pegou o arpão. Leve para o Tomé, no píer." },
    ],
    tomeArpao: [
      { quem: "Tomé, o pescador", retrato: P, texto: "Meu arpão! Achei que nunca mais ia ver ele." },
      { quem: "Tomé, o pescador", retrato: P, texto: "Sabe de uma coisa? Fica com ele, capitão. Você vai até o fim do píer. Eu não." },
      { quem: N, texto: "Você ganhou o Arpão do Tomé. +2 no ataque contra o Kraken." },
    ],
  },

  // textos da tela de luta
  luta: {
    kraken: { inicio: "O Kraken ergue os tentáculos. Sua vez, capitão!", ataca: "O Kraken ataca!", alvo: "Kraken" },
    tentaculo: {
      inicio: "Um tentáculo sozinho, grosso como um mastro, bloqueia o píer. Sua vez, capitão!",
      ataca: "O tentáculo chicoteia!",
      alvo: "tentáculo",
      vitoria: "O tentáculo se encolhe e afunda na água preta. +15 de ouro. O caminho até o sino está livre... por enquanto.",
    },
  },
  // a luta menor: no meio do píer, antes do sino
  emboscada: [
    { quem: N, texto: "As tábuas do píer tremem. A água ao lado ferve..." },
    { quem: N, texto: "Um tentáculo sobe da maré preta e se enrola no corrimão, bem na sua frente!" },
  ],
  tentaculoVenceu: [
    { quem: N, texto: "A água volta a ficar parada. Lá na ponta do píer, o sino balança sozinho com o vento." },
    { quem: N, texto: "Se um só tentáculo deu esse trabalho, imagine o dono dele. Talvez valha passar na taverna antes." },
  ],

  placa: [{ quem: N, texto: "\"Píer de Sal Negro. Proibido pescar depois do sino.\"" }],
  sinoAntes: [
    { quem: N, texto: "Um sino de bronze, verde de tão velho. A corda ainda está firme." },
  ],
  sinoPergunta: { quem: N, texto: "Tocar o sino?" },
  sinoToca: [{ quem: N, texto: "DONG. DONG. DONG. O som vai longe, por cima da água preta..." }],
  krakenSobe: [{ quem: N, texto: "A água ferve. Tentáculos sobem dos dois lados do píer. O Kraken da Maré Negra veio atender ao chamado!" }],
  fugiu: [{ quem: N, texto: "Você corre pelo píer sem olhar para trás. Os tentáculos afundam devagar, esperando." }],
};

// Créditos do fim (recebem o capitão, para usar o nome e o que ele levou no baú)
export const CREDITOS = (cap) => [
  { titulo: "Um jogo de", linhas: ["Daniel Wallans"] },
  { titulo: "Criação, história e programação", linhas: ["Daniel Wallans"] },
  { titulo: "Baseado em", linhas: ["A Forja, o jogo de texto em Java", "onde o Kraken nasceu"], pequeno: false },
  { titulo: "Elenco", elenco: [
    ["capitao", `Capitão ${cap.nome === "Capitão" ? "sem nome" : cap.nome}`, "o único que o mar devolveu"],
    ["taverneiro", "Bartolomeu", "dono da Âncora Torta"],
    ["anne", "Anne", "navegadora e vigia do farol"],
    ["barbacinza", "Barbacinza", "o velho que sempre soube"],
    ["garcom", "Rosa", "que carrega rápido e cobra o fiado"],
    ["bebado", "Marujo Caolho", "devedor oficial da taverna"],
    ["pescador", "Tomé", "pescador sem peixe e sem arpão"],
    ["vigia", "Vigia Dorival", "lanterna acesa, olho aberto"],
  ] },
  { titulo: "E no papel do monstro", linhas: ["O Kraken da Maré Negra", "e um tentáculo muito teimoso"] },
  { titulo: "A sua viagem", linhas: [
    `${cap.ouro} moedas de ouro no bolso`,
    cap.bau?.length ? `No baú: ${cap.bau.join(", ")}` : "O baú voltou vazio",
  ], pequeno: true },
  { titulo: "Feito com", linhas: ["Phaser 3 e Vite", "Fontes: IM Fell English, de Igino Marini, e Spectral, da Production Type"], pequeno: true },
  { titulo: "Agradecimentos", linhas: ["A todo mundo que jogou até aqui.", "Que a maré de Sal Negro continue azul."], pequeno: true },
];
