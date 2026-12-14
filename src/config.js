// Configurações do jogador, guardadas no navegador.
const CHAVE = "mare-negra-config";
const PADRAO = { volume: 30, musica: 60, efeitos: 80, resolucao: "auto" };

export const RESOLUCOES = [
  { id: "auto", nome: "Automática" },
  { id: "540", nome: "Baixa (540p)" },
  { id: "720", nome: "Média (720p)" },
  { id: "1080", nome: "Alta (1080p)" },
  { id: "1440", nome: "Muito alta (1440p)" },
];

export function lerConfig() {
  try { return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; }
  catch { return { ...PADRAO }; }
}

export function salvarConfig(c) {
  try { localStorage.setItem(CHAVE, JSON.stringify(c)); } catch { /* sem localStorage: fica só nesta sessão */ }
}
