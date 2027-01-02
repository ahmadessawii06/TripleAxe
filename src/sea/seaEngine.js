import { makeProgram, readVoxels } from '../shared/gl';
import { buildSolid } from './axeModel';
import { buildSea } from './seaModel';
import { BODY_FS, BODY_VS, EYE, RINGS, SOLID_FS, SOLID_VS, WATER_FS, WATER_VS } from './seaShaders';
import { FLIP_TIME, LEAP_TIME, WET, drawSplash, drawSwimmers, leaperIn, startFor } from './swimmers';

// الصفحة الرئيسية الحية: البحر بيتموج، والدلافين بتسبح حوالين الفأس وبتختفي وراه
const ZOOM = { axe: 1.4, 'axe-short': 1.56 }; // عدسة كل صورة
const FIRST = 7;
const LIT = { day: [1, 1, 1], night: [0.34, 0.45, 0.74] }; // لون اللي بيسبحوا
const MOON = 0.35;

// وين بتخلص اليابسة من الصورة، من الشمال لليمين (نسبة من طولها). المي تحتها بس
const SHORE = {
  axe: [0.655, 0.655, 0.652, 0.65, 0.649, 0.649, 0.649, 0.649, 0.649, 0.649, 0.649, 0.649, 0.649, 0.649, 0.649, 0.649, 0.694, 0.694, 0.696, 0.698, 0.7, 0.701, 0.702, 0.702, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.702, 0.701, 0.7, 0.699, 0.698, 0.697, 0.696, 0.695, 0.694, 0.693, 0.65, 0.65, 0.65, 0.65, 0.65, 0.65, 0.65, 0.652, 0.655, 0.657, 0.657, 0.657, 0.657, 0.657, 0.657, 0.657, 0.657],
  'axe-short': [0.702, 0.698, 0.69, 0.684, 0.674, 0.665, 0.656, 0.651, 0.65, 0.645, 0.644, 0.641, 0.639, 0.639, 0.639, 0.639, 0.639, 0.639, 0.639, 0.639, 0.639, 0.639, 0.68, 0.682, 0.684, 0.685, 0.686, 0.686, 0.686, 0.686, 0.686, 0.686, 0.686, 0.686, 0.686, 0.686, 0.686, 0.685, 0.684, 0.683, 0.682, 0.68, 0.639, 0.639, 0.64, 0.64, 0.642, 0.645, 0.65, 0.65, 0.65, 0.652, 0.652, 0.655, 0.66, 0.664, 0.667, 0.668, 0.668, 0.668, 0.668, 0.668, 0.668, 0.668],
};
const LOW = 0.6;
const SPAN = 0.15;

// src: صورة الصفحة، نهار أو ليل. show: مين ينط أول إشي (dolphin أو axolotl). onLeap(مين, كم ثانية)
export function createSea(canvas, name, { src, night, show, onLeap, onReady }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
  if (!gl) return { stop() {} };
  const [voxels, parts] = buildSea();
  const solid = buildSolid();
  const buffer = (data) => {
    const made = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, made);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return made;
  };
  const [quad, model, blocks] = [new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), voxels, solid].map(buffer);
  const [water, body, hidden] = [[WATER_VS, WATER_FS], [BODY_VS, BODY_FS], [SOLID_VS, SOLID_FS]].map((code) => makeProgram(gl, ...code));
  const find = (program, list) => Object.fromEntries(list.map((id) => [id, gl.getUniformLocation(program, id)]));
  const W = find(water, ['pic', 'shore', 't', 'tall', 'wide', 'ring', 'low', 'sun']);
  const B = find(body, ['v', 'm', 'lit']);
  const S = find(hidden, ['v']);
  const texture = (unit, ...image) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, ...image);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };
  const line = SHORE[name];
  texture(1, gl.LUMINANCE, line.length, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array(line.map((n) => Math.ceil(((n - LOW) / SPAN) * 255))));
  const attach = (program, buffered, id, n) => {
    for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffered);
    const at = gl.getAttribLocation(program, id);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, n, gl.FLOAT, false, 0, 0);
  };

  let tall = 1;
  let view;
  const lens = () => {
    const wide = ZOOM[name] / tall;
    const [near, far] = [8, 400];
    const k = (far + near) / (far - near);
    view = new Float32Array([2 / wide, 0, 0, 0, 0, 2 / ZOOM[name], 0, 0, 0, 0.1, -k, -1, (-2 * EYE[0]) / wide, (-2 * EYE[1]) / ZOOM[name] - 0.1 * EYE[2], k * EYE[2] - (2 * far * near) / (far - near), EYE[2]]);
  };
  const fit = () => {
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * sharp);
    canvas.height = Math.round(canvas.clientHeight * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const rings = [];
  const splashes = [];
  let before; // حالة السبّاحين قبل لحظة
  const watch = (t, swimmers) => {
    swimmers.forEach(({ at, wet, big, hidden: under }, i) => {
      const last = before?.[i];
      if (!last || last.wet === wet) return;
      const [x, , z] = under ? last.at : at;
      const power = under ? last.big : big;
      rings.unshift({ x, z, t, power: power ? 0.5 + power * 0.5 : 0.45 });
      rings.length = Math.min(rings.length, RINGS);
      if (power) splashes.push({ x, z, t, power });
    });
    before = swimmers;
    while (splashes.length && t - splashes[0].t > WET) splashes.shift();
  };
  const waves = new Float32Array(RINGS * 4);

  const draw = (part, m) => {
    gl.uniformMatrix4fv(B.m, false, m);
    gl.drawArrays(gl.TRIANGLES, ...parts[part]);
  };
  const paint = (t, lap) => {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(water);
    attach(water, quad, 'q', 2);
    gl.uniform1i(W.pic, 0);
    gl.uniform1i(W.shore, 1);
    gl.uniform1f(W.t, t);
    gl.uniform1f(W.tall, tall);
    gl.uniform1f(W.wide, ZOOM[name]);
    gl.uniform2f(W.low, LOW, SPAN);
    gl.uniform1f(W.sun, night ? MOON : 1);
    waves.fill(0);
    rings.forEach((ring, i) => waves.set([ring.x, ring.z, t - ring.t, t - ring.t < 2.4 ? ring.power : 0], i * 4));
    gl.uniform4fv(W.ring, waves);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(hidden);
    attach(hidden, blocks, 'p', 3);
    gl.uniformMatrix4fv(S.v, false, view);
    gl.colorMask(false, false, false, false);
    gl.drawArrays(gl.TRIANGLES, 0, solid.length / 3);
    gl.colorMask(true, true, true, true);

    gl.useProgram(body);
    for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER, model);
    readVoxels(gl, body);
    gl.uniformMatrix4fv(B.v, false, view);
    gl.uniform3f(B.lit, ...LIT[night ? 'night' : 'day']);
    watch(t, drawSwimmers(lap, draw));
    for (const one of splashes) drawSplash(t - one.t, one, draw);
  };

  const start = startFor(show, show ? 1.6 : FIRST);
  let frame;
  let first;
  let last = 0;
  const tick = (ms) => {
    frame = requestAnimationFrame(tick);
    first ??= ms;
    const t = (ms - first) / 1000;
    if (ms - last < 15) return; // 60 صورة بالثانية بتكفي
    if (canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1) !== canvas.width) fit();
    const leaper = last && leaperIn(start + t - (ms - last) / 1000, start + t);
    last = ms;
    if (leaper) onLeap(leaper, leaper === 'dolphin' ? LEAP_TIME : FLIP_TIME);
    paint(t, start + t);
  };

  let open = true;
  const image = new Image();
  image.src = src;
  image.decode().then(() => {
    if (!open || gl.isContextLost()) return;
    texture(0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    tall = image.naturalHeight / image.naturalWidth;
    lens();
    fit();
    onReady?.();
    frame = requestAnimationFrame(tick);
  }).catch(() => {}); // بتضل الصورة العادية
  return {
    stop() {
      open = false;
      cancelAnimationFrame(frame);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
