// Comptes d'une image, toutes passes comprises. Le moteur compte ses appels de dessin, pas tous ses triangles : on compte ici.
import type { AbstractEngine } from '@babylonjs/core/Engines/abstractEngine.js';
import type { Counters } from '../app/contracts.ts';

type Draw = (fillMode: number, start: number, count: number, instancesCount?: number) => void;
type Mutable = { -readonly [K in keyof Counters]: Counters[K] };

export interface FrameCounters { begin(): void; end(): void; readonly last: Counters }

export function countDraws(engine: AbstractEngine): FrameCounters {
  const total: Mutable = { drawCalls: 0, triangles: 0, instances: 0 }, last: Mutable = { ...total };
  const methods = engine as unknown as Record<'drawElementsType' | 'drawArraysType', Draw>;
  for (const name of ['drawElementsType', 'drawArraysType'] as const) {
    const original = methods[name];
    methods[name] = function (fillMode, start, count, instancesCount) {
      const n = instancesCount || 1;
      total.drawCalls++; total.instances += n; total.triangles += count / 3 * n;
      original.call(this, fillMode, start, count, instancesCount);
    };
  }
  return {
    begin() { total.drawCalls = 0; total.triangles = 0; total.instances = 0; },
    end() { last.drawCalls = total.drawCalls; last.triangles = Math.round(total.triangles); last.instances = total.instances; },
    last,
  };
}
