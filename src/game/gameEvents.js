export class Bus {
  constructor() { this.h = {}; }
  on(e, f) { (this.h[e] || (this.h[e] = [])).push(f); return () => this.off(e, f); }
  off(e, f) { this.h[e] = (this.h[e] || []).filter(x => x !== f); }
  emit(e, d) {
    [...(this.h[e] || [])].forEach(f => {
      try { f(d); } catch (error) { console.error(`[gameEvents:${e}]`, error); }
    });
  }
}
const BUS_KEY = Symbol.for('promptoria.gameEvents');
export const gameEvents = globalThis[BUS_KEY] || new Bus();
globalThis[BUS_KEY] = gameEvents;
Object.setPrototypeOf(gameEvents, Bus.prototype);
