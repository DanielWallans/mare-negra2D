// Salva o capitão e o relógio no navegador (localStorage).
const CHAVE = "mare-negra-save";

export function salvar(registry) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ cap: registry.get("cap"), relogio: registry.get("relogio") ?? 0, flags: registry.get("flags") ?? {} }));
  } catch { /* navegador sem localStorage: segue sem salvar */ }
}

export function carregar() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE));
    return d?.cap ? d : null;
  } catch { return null; }
}

export function apagarSave() {
  try { localStorage.removeItem(CHAVE); } catch { /* nada */ }
}
