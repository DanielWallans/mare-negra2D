// Lista os objetos separados (por transparência) de uma folha PNG.
const { PNG } = require(process.env.PNGJS || "pngjs");
const fs = require("fs");
const img = PNG.sync.read(fs.readFileSync(process.argv[2]));
const { width: W, height: H, data } = img;
const vis = new Uint8Array(W * H), caixas = [];
for (let i = 0; i < W * H; i++) {
  if (vis[i] || data[i * 4 + 3] < 20) continue;
  let x0 = W, y0 = H, x1 = 0, y1 = 0, n = 0; const pilha = [i]; vis[i] = 1;
  while (pilha.length) {
    const j = pilha.pop(), x = j % W, y = (j / W) | 0; n++;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= W || b >= H) continue;
      const k = b * W + a; if (!vis[k] && data[k * 4 + 3] >= 20) { vis[k] = 1; pilha.push(k); }
    }
  }
  if (n > 60) caixas.push([x0, y0, x1 - x0 + 1, y1 - y0 + 1, n]);
}
console.log(JSON.stringify(caixas));
