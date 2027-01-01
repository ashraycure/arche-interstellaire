// Babylon.js compte ses appels de dessin, pas ses triangles hors de la passe principale : on compte tout au même endroit.
export function instrument(engine) {
  const total = { drawCalls: 0, triangles: 0, instances: 0 }, last = { ...total };
  const wrap = (name) => {
    const original = engine[name];
    engine[name] = function (fillMode, start, count, instancesCount) {
      const n = instancesCount || 1;
      total.drawCalls++; total.instances += n; total.triangles += count / 3 * n;
      return original.call(this, fillMode, start, count, instancesCount);
    };
  };
  wrap('drawElementsType');
  wrap('drawArraysType');
  return {
    beginFrame() { total.drawCalls = 0; total.triangles = 0; total.instances = 0; },
    endFrame() { Object.assign(last, total); last.triangles = Math.round(last.triangles); },
    last,
  };
}
