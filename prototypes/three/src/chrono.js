// Variante « chrono » : temps de la carte graphique et du fil principal, médianes glissantes dans __bench.info. Hors mesure de base.
import { GPUTimer } from 'three/webgpu';

const WINDOW = 240;
const median = (values) => (values.length ? Number(values.slice().sort((a, b) => a - b)[values.length >> 1].toFixed(2)) : null);

export class Chrono {
  constructor(renderer) {
    this.timer = new GPUTimer(renderer);
    this.samples = { gpu: [], cpu: [], interval: [] };
    this.last = 0;
    this.started = 0;
  }

  push(key, value) {
    const list = this.samples[key];
    list.push(value);
    if (list.length > WINDOW) list.shift();
  }

  /** Début du travail d'une image, placement compris. */
  start() {
    this.started = performance.now();
    if (this.last) this.push('interval', this.started - this.last);
    this.last = this.started;
  }

  measure(draw) {
    this.timer.begin();
    draw();
    this.timer.end().then((result) => { if (result) this.push('gpu', result.delta); });
    this.push('cpu', performance.now() - this.started);
  }

  get info() { return Object.fromEntries(Object.entries(this.samples).map(([key, list]) => [`${key}Ms`, median(list)])); }
}
