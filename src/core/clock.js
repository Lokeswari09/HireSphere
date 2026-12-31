export function createClock(initialTime = null) {
  let fixed = initialTime === null ? null : new Date(initialTime);
  return {
    now() {
      return fixed ? new Date(fixed.getTime()) : new Date();
    },
    iso() {
      return this.now().toISOString();
    },
    timestamp() {
      return this.now().getTime();
    },
    set(time) {
      fixed = new Date(time);
    },
    advanceMilliseconds(ms) {
      const base = fixed ? fixed.getTime() : Date.now();
      fixed = new Date(base + ms);
      return fixed;
    },
    reset() {
      fixed = null;
    },
  };
}
