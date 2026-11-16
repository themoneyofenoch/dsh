/**
 * Headless smoke test for the parts of client.js that do not need a real browser:
 * world building, the perspective painter, hover hit-testing and the page parser's
 * empty-input path. It stubs just enough canvas and DOM to run the Engine once.
 *
 *   node tools/test-render.mjs
 */

import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = dirname(here);

/* ---------------------------------------------------------------- stubs */

const ops = [];
function makeCtx2d() {
  const gradient = { addColorStop() {} };
  const rec = (name) => (...args) => {
    ops.push([name, ...args]);
    if (name === 'measureText') return { width: String(args[0] || '').length * 6 };
    if (name === 'createLinearGradient') return gradient;
    return undefined;
  };
  return {
    canvas: null,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '10px sans-serif',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetY: 0,
    setTransform: rec('setTransform'),
    clearRect: rec('clearRect'),
    fillRect: rec('fillRect'),
    beginPath: rec('beginPath'),
    moveTo: rec('moveTo'),
    lineTo: rec('lineTo'),
    quadraticCurveTo: rec('quadraticCurveTo'),
    closePath: rec('closePath'),
    fill: rec('fill'),
    stroke: rec('stroke'),
    save: rec('save'),
    restore: rec('restore'),
    clip: rec('clip'),
    drawImage: rec('drawImage'),
    fillText: rec('fillText'),
    measureText: rec('measureText'),
    createLinearGradient: rec('createLinearGradient'),
  };
}

function makeCanvas() {
  const ctx2d = makeCtx2d();
  const listeners = new Map();
  const canvas = {
    width: 0,
    height: 0,
    style: {},
    classList: { toggle() {} },
    getContext: () => ctx2d,
    focus() {},
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type) {
      listeners.delete(type);
    },
    requestPointerLock() {},
    getBoundingClientRect: () => ({ width: 1200, height: 760, left: 0, top: 0 }),
    parentElement: null,
  };
  canvas.parentElement = {
    getBoundingClientRect: () => ({ width: 1200, height: 760, left: 0, top: 0 }),
    appendChild() {},
  };
  return canvas;
}

const win = {
  devicePixelRatio: 2,
  innerWidth: 1200,
  innerHeight: 760,
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  addEventListener() {},
  removeEventListener() {},
  requestAnimationFrame() {
    return 0;
  },
  cancelAnimationFrame() {},
  open: () => null,
};

globalThis.window = win;
globalThis.document = {
  documentElement: { style: {} },
  addEventListener() {},
  removeEventListener() {},
  pointerLockElement: null,
  exitPointerLock() {},
};
globalThis.getComputedStyle = () => ({ colorScheme: 'light' });

// the painter only blits a poster once the bitmap reports a natural size; this stub
// fires onload synchronously when src is assigned, standing in for a decoded image
globalThis.Image = class {
  constructor() {
    this.naturalWidth = 0;
    this.naturalHeight = 0;
    this.decoding = 'sync';
    this.crossOrigin = null;
    this.onload = null;
    this.onerror = null;
  }
  set src(value) {
    this._src = value;
    this.naturalWidth = 400;
    this.naturalHeight = 620;
    if (this.onload) this.onload();
  }
  get src() {
    return this._src;
  }
};
globalThis.requestAnimationFrame = win.requestAnimationFrame;
globalThis.cancelAnimationFrame = win.cancelAnimationFrame;
globalThis.AbortController = globalThis.AbortController || class { abort() {} };
globalThis.__KZ3D_TEST__ = true;

let loaded = null;
win.__ModuleLoader__ = {
  load(spec) {
    loaded = spec;
  },
};

await import(pathToFileURL(join(pkg, 'client.js')).href);
assert.ok(loaded, 'client.js must call window.__ModuleLoader__.load');
assert.strictEqual(loaded.id, 'kingezana-3d', 'module id must match the package name');

const ReactStub = {
  createElement: () => null,
  useRef: () => ({ current: null }),
  useState: (v) => [v, () => {}],
  useEffect: () => {},
  useCallback: (fn) => fn,
  useMemo: (fn) => fn(),
};
const plugin = loaded.factory((name) => {
  if (name === 'react') return ReactStub;
  throw new Error('unexpected require: ' + name);
});
assert.deepStrictEqual(plugin.inject, ['slots', 'locale'], 'must inject slots and locale');
assert.strictEqual(typeof plugin.apply, 'function');

const { Engine, buildWorld, parseSiteHtml, SNAPSHOT, META } = plugin.__test;

/* ------------------------------------------------------------- world */

const world = buildWorld(SNAPSHOT.sections);
assert.ok(world.rooms.length >= 5, 'the baked snapshot must produce rooms');
assert.strictEqual(world.length, world.rooms.length * 7);
assert.strictEqual(META.source, 'https://kingezana.com/');

for (const room of world.rooms) {
  assert.ok(room.title && room.title.length > 2, `room ${room.index} needs a title`);
  assert.ok(room.doors.length >= 1, `room ${room.index} needs at least one door`);
  for (const door of room.doors) {
    assert.ok(/^(https?|mailto):/.test(door.href), `door href must be absolute: ${door.href}`);
    assert.ok(door.z > room.z0 && door.z < room.z1, `door ${door.label} must sit inside its bay`);
  }
  for (const poster of room.images) {
    assert.ok(/^data:image\//.test(poster.src), 'baked posters are embedded data URIs');
  }
}

const hero = world.rooms[0];
assert.strictEqual(hero.images.length, 2, 'the hero room hangs two posters');

/* ------------------------------------------------------------ render */

function paint(engine, label, minFills = 8, minTexts = 1) {
  ops.length = 0;
  engine.draw();
  const fills = ops.filter((op) => op[0] === 'fill').length;
  const texts = ops.filter((op) => op[0] === 'fillText').length;
  const images = ops.filter((op) => op[0] === 'drawImage').length;
  if (process.env.KZ3D_DEBUG) console.log(`  ${label}: ${fills} fills, ${texts} labels, ${images} images`);
  assert.ok(fills >= minFills, `${label}: expected at least ${minFills} filled polygons, got ${fills}`);
  assert.ok(texts >= minTexts, `${label}: expected at least ${minTexts} labels, got ${texts}`);
  return { fills, texts, images };
}

const engine = new Engine(makeCanvas(), {});
engine.resize();
assert.ok(engine.w > 0 && engine.hh > 0 && engine.f > 0, 'the viewport must be measured');

const orbit = paint(engine, 'orbit', 40, 4);
assert.ok(orbit.images >= 1, 'at least one poster bitmap must be blitted from the hero bay');
engine.setMode('walk');
const walk = paint(engine, 'walk');
assert.ok(walk.fills > 0, 'walk mode draws polygons too');

// the far end of the corridor must still draw (near-plane clipping path)
engine.cam.z = world.length - 1.2;
engine.cam.yaw = 0;
engine.cam.pitch = 0;
paint(engine, 'walk at the end wall');

// and looking backwards
engine.cam.yaw = Math.PI;
paint(engine, 'walk looking back');

// dark palette path
engine.dark = true;
paint(engine, 'dark palette');
engine.dark = false;

/* -------------------------------------------------------- hit testing */

engine.setMode('walk');
engine.cam.x = 0;
engine.cam.z = hero.zc;
engine.cam.yaw = 0;
engine.cam.pitch = 0;
engine.pointer.inside = true;

const door = hero.doors[0];
// stand two metres before the door and look at it, so it is in front of the camera
engine.cam.z = door.z - 2;
engine.draw(); // a real frame always precedes hit-testing (it caches the camera basis)
const inward = -Math.sign(door.x) || 1;
const projected = engine.project(
  [door.x + inward * 0.35, 2.34 * 0.55, door.z],
  engine.basis(),
  engine.eye(),
);
assert.ok(projected, 'the first door must project into view from its own bay');
engine.pointer.x = projected.x;
engine.pointer.y = projected.y;
const hit = engine.hoverTarget();
assert.ok(hit && hit.kind === 'door', 'pointing at a door must hit it');
assert.strictEqual(hit.href, door.href);

engine.pointer.x = -1e5;
engine.pointer.y = -1e5;
assert.strictEqual(engine.hoverTarget(), null, 'pointing at nothing must not hit a door');

// walk out of bounds and make sure the clamp holds
engine.keys.add('KeyW');
for (let i = 0; i < 400; i += 1) engine.tick(0.05);
engine.keys.clear();
assert.ok(engine.cam.z <= world.length - 1.1 + 1e-9, 'walking stays inside the gallery');
assert.ok(Math.abs(engine.cam.x) <= 4.4 - 0.45 + 1e-9, 'walking stays between the walls');

/* ---------------------------------------------------------- parsing */

assert.deepStrictEqual(parseSiteHtml('', 'https://kingezana.com/'), [], 'empty HTML yields no rooms');
assert.deepStrictEqual(parseSiteHtml('   \n  ', 'https://kingezana.com/'), [], 'blank HTML yields no rooms');

/* ------------------------------------------------------------- apply */

const registrations = [];
const fakeCtx = {
  locale: null,
  effect(fn, label) {
    const dispose = fn();
    assert.strictEqual(typeof dispose, 'function', `effect ${label} must dispose`);
  },
  slots: {
    inject(name, fn) {
      registrations.push({ name, fn });
    },
    register(options, component) {
      registrations.push({ register: options, component });
      return () => {};
    },
  },
};
plugin.apply(fakeCtx);
const slotNames = registrations.filter((r) => r.name).map((r) => r.name);
assert.ok(slotNames.includes('sidebar.panellist'), 'must fill the sidebar panel list');
assert.ok(slotNames.includes('main'), 'must fill the main panel slot');

// run the injection callbacks so the register() calls happen; the main slot uses a
// generator (deferred registration), so drive any iterator it returns
for (const item of registrations.filter((r) => r.fn)) {
  const result = item.fn();
  if (result && typeof result.next === 'function') {
    let step = result.next();
    while (!step.done) step = result.next(await step.value);
  }
}
const registers = registrations.filter((r) => r.register);
const panel = registers.find((r) => r.register.name === 'sidebar.panellist');
const main = registers.find((r) => r.register.name === 'main');
assert.ok(panel, 'sidebar.panellist must register');
assert.strictEqual(panel.register.id, 'kingezana-3d');
assert.strictEqual(typeof panel.register.label, 'function');
assert.ok(main, 'main must register');
assert.strictEqual(main.register.key, 'kingezana-3d');
assert.strictEqual(typeof main.component, 'function', 'the main panel needs a component');

console.log('PASS  world rooms:      ', world.rooms.length);
console.log('PASS  orbit draw ops:   ', orbit.fills, 'fills,', orbit.texts, 'labels,', orbit.images, 'posters');
console.log('PASS  walk draw ops:    ', walk.fills, 'fills,', walk.texts, 'labels');
console.log('PASS  door hit test:    ', hit.door.label);
console.log('PASS  slots:            ', slotNames.join(', '));
