export const YAW_STEPS = 256;

/** [x, y, z, rotation quantifiée + échelle / 4] ; l'inclinaison se retrouve dans le shader d'après x et y. */
export function packInstances({ count, data, stride }) {
  const packed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const s = i * stride, o = i * 4;
    packed[o] = data[s]; packed[o + 1] = data[s + 1]; packed[o + 2] = data[s + 2];
    const turn = data[s + 4] / (2 * Math.PI);
    packed[o + 3] = Math.floor((turn - Math.floor(turn)) * YAW_STEPS) + data[s + 3] / 4;
  }
  return packed;
}
