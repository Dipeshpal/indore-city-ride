import * as T from "./node_modules/three/build/three.module.js";

// Static geometry takes a third less memory with small number types, and its
// copy in main memory is dropped once the graphics card has it. Such geometry
// cannot be read or uploaded again, so ride.js reloads after a lost context.
function drop() {
  this.array = null;
}
function small(attribute, Type, top, size) {
  const { array, count, itemSize } = attribute, out = new Type(count * size);
  for (let i = 0; i < count; i++) for (let k = 0; k < itemSize; k++) {
    const v = array[i * itemSize + k];
    // Values that do not fit stay as they are.
    if (v > 1.0001 || v < (top === 127 ? -1.0001 : -0.0001)) return attribute;
    out[i * size + k] = Math.round(v * top);
  }
  return new T.BufferAttribute(out, size, true);
}
export function pack(geometry) {
  const { normal, color, uv } = geometry.attributes;
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  if (normal) geometry.setAttribute("normal", small(normal, Int8Array, 127, 4));
  if (color) geometry.setAttribute("color", small(color, Uint16Array, 65535, 4));
  if (uv) geometry.setAttribute("uv", small(uv, Uint16Array, 65535, 2));
  for (const attribute of Object.values(geometry.attributes)) attribute.onUpload(drop);
  geometry.index?.onUpload(drop);
  return geometry;
}
