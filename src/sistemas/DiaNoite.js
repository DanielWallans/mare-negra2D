import Phaser from "phaser";

// Um dia inteiro dura 20 minutos de jogo: 10 de dia (6h às 18h) e 10 de noite (18h às 6h).
export const DURACAO_DIA = 20 * 60; // segundos
const MAX_LUZES = 16;

const FRAG = `
precision mediump float;
uniform sampler2D uMainSampler;
varying vec2 outTexCoord;
uniform vec2 uRes;
uniform vec3 uTom;
uniform float uDessat;
uniform float uLuzForca;
uniform float uTempo;
uniform float uQtd;
uniform vec3 uLuzes[${MAX_LUZES}];

void main() {
  vec4 cor = texture2D(uMainSampler, outTexCoord);
  vec2 pos = vec2(outTexCoord.x * uRes.x, (1.0 - outTexCoord.y) * uRes.y);

  // cor ambiente: de dia branco, no pôr do sol laranja, de noite azul escuro
  float cinza = dot(cor.rgb, vec3(0.299, 0.587, 0.114));
  vec3 base = mix(cor.rgb, vec3(cinza), uDessat) * uTom;

  // luzes quentes (velas, lanternas, lareira), com tremor
  float luz = 0.0;
  for (int i = 0; i < ${MAX_LUZES}; i++) {
    if (float(i) >= uQtd) break;
    vec3 l = uLuzes[i];
    float tremor = 0.92 + 0.08 * sin(uTempo * 9.0 + float(i) * 2.3) * sin(uTempo * 5.3 + float(i));
    float d = distance(pos, l.xy) / (l.z * tremor);
    luz += pow(clamp(1.0 - d, 0.0, 1.0), 1.3);
  }
  luz = clamp(luz, 0.0, 1.2) * uLuzForca;
  vec3 quente = (cor.rgb * 1.25 + vec3(0.10, 0.06, 0.02)) * vec3(1.0, 0.78, 0.48) * luz;

  // vinheta leve nas bordas
  vec2 uv = outTexCoord - 0.5;
  float vinheta = 1.0 - dot(uv, uv) * 0.9;

  gl_FragColor = vec4((base + quente) * vinheta, cor.a);
}`;

export class LuzPipeline extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  constructor(game) {
    super({ game, name: "LuzPipeline", fragShader: FRAG });
    this.tom = [1, 1, 1];
    this.dessat = 0;
    this.luzForca = 0;
    this.luzes = [];
  }
  onPreRender() {
    this.set2f("uRes", this.renderer.width, this.renderer.height);
    this.set3f("uTom", ...this.tom);
    this.set1f("uDessat", this.dessat);
    this.set1f("uLuzForca", this.luzForca);
    this.set1f("uTempo", this.game.loop.time / 1000);
    const n = Math.min(this.luzes.length, MAX_LUZES);
    this.set1f("uQtd", n);
    const arr = new Float32Array(MAX_LUZES * 3);
    for (let i = 0; i < n; i++) arr.set(this.luzes[i], i * 3);
    this.set3fv("uLuzes", arr);
  }
}

// Tons por hora do dia: [hora, r, g, b, dessaturação, força das luzes]
const TONS = [
  [0, .30, .36, .62, .35, 1],
  [4.5, .30, .36, .62, .35, 1],
  [6, .95, .72, .66, .1, .5],
  [7.5, 1, 1, 1, 0, 0],
  [16.5, 1, 1, 1, 0, 0],
  [18, 1, .70, .52, .05, .5],
  [19.5, .38, .40, .66, .3, 1],
  [24, .30, .36, .62, .35, 1],
];

export function tomDaHora(h) {
  for (let i = 0; i < TONS.length - 1; i++) {
    const [h0, ...a] = TONS[i], [h1, ...b] = TONS[i + 1];
    if (h >= h0 && h <= h1) {
      const t = (h - h0) / (h1 - h0);
      return a.map((v, k) => v + (b[k] - v) * t);
    }
  }
  return TONS[0].slice(1);
}

export function horaAtual(registry) {
  const s = registry.get("relogio") ?? 0;
  return (16 + (s / DURACAO_DIA) * 24) % 24; // o jogo começa às 16h
}

export function diaAtual(registry) {
  const s = registry.get("relogio") ?? 0;
  return 1 + Math.floor((s / DURACAO_DIA * 24 + 16) / 24);
}

export function textoHora(registry) {
  const h = horaAtual(registry);
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 6) * 10;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function ehNoite(registry) {
  const h = horaAtual(registry);
  return h >= 18.5 || h < 5.5;
}

// Liga o shader na câmera do mundo. interior: o ambiente escurece menos (tem velas e lareira).
export function criarDiaNoite(cena, camera, { interior = false } = {}) {
  const webgl = cena.renderer.type === Phaser.WEBGL;
  if (webgl) {
    if (!cena.renderer.pipelines.has("LuzPipeline")) cena.renderer.pipelines.addPostPipeline("LuzPipeline", LuzPipeline);
    camera.setPostPipeline("LuzPipeline");
  }
  const pipe = webgl ? camera.getPostPipeline("LuzPipeline") : null;
  const fontes = []; // { x, y, raio } em coordenadas do mundo

  return {
    luz(x, y, raio) { fontes.push({ x, y, raio }); },
    atualizar(dt, parado = false) {
      if (!parado) cena.registry.set("relogio", (cena.registry.get("relogio") ?? 0) + dt / 1000);
      if (!pipe) return;
      let [r, g, b, dess, forca] = tomDaHora(horaAtual(cena.registry));
      if (interior) {
        // dentro da taverna a noite pesa menos e as velas sempre brilham um pouco
        r = .55 + r * .45; g = .5 + g * .5; b = .48 + b * .52; dess *= .4; forca = .55 + forca * .45;
      }
      pipe.tom = [r, g, b];
      pipe.dessat = dess;
      pipe.luzForca = forca;
      const z = camera.zoom, v = camera.worldView;
      pipe.luzes = fontes.map((f) => [(f.x - v.x) * z, (f.y - v.y) * z, f.raio * z]);
    },
  };
}
