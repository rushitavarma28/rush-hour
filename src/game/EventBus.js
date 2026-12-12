class Emitter {
  constructor() {
    this.events = new Map();
  }

  on(event, fn) {
    if (!this.events.has(event)) this.events.set(event, new Set());
    this.events.get(event).add(fn);
    return () => this.off(event, fn);
  }

  once(event, fn) {
    const off = this.on(event, (...args) => {
      off();
      fn(...args);
    });
    return off;
  }

  off(event, fn) {
    this.events.get(event)?.delete(fn);
  }

  emit(event, ...args) {
    const set = this.events.get(event);
    if (!set) return;
    for (const fn of [...set]) {
      try {
        fn(...args);
      } catch (err) {
        console.error(`[Rush Hour] event "${event}" failed:`, err);
      }
    }
  }

  clear() {
    this.events.clear();
  }
}

export const bus = new Emitter();
